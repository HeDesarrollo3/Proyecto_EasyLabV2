import { Injectable, ConflictException, InternalServerErrorException, UnauthorizedException, NotFoundException } from '@nestjs/common';
import { DataSource } from 'typeorm';
import * as bcrypt from 'bcrypt';
import * as crypto from 'crypto'; // For SHA1
import { JwtService } from '@nestjs/jwt';
import { MailService } from '../mail/mail.service';
import { RegisterPatientDto } from './dto/register-patient.dto';
import { LoginDto } from './dto/login.dto';

@Injectable()
export class AuthService {
    constructor(
        private dataSource: DataSource,
        private jwtService: JwtService,
        private mailService: MailService
    ) { }

    async login(dto: LoginDto): Promise<{ success: boolean; user?: any; token?: string; message: string }> {
        try {
            // 1. Find user by email using SP
            const users = await this.dataSource.query(
                `EXEC [dbo].[SP_AUTH_GET_PATIENT_BY_EMAIL] @Email = @0`,
                [dto.email]
            );

            if (!users || users.length === 0) {
                throw new NotFoundException('El correo electrónico no se encuentra registrado.');
            }

            const user = users[0];

            // 1.1 Check if account is verified (State 'X' = Pending)
            if (user.state === 'X') {
                throw new UnauthorizedException({
                    message: 'Tu cuenta aún no ha sido verificada. Por favor revisa tu correo electrónico.',
                    patientId: user.patientId
                });
            }

            const isBcrypt = user.storedPassword.startsWith('$2b$');
            let isPasswordCorrect = false;

            if (isBcrypt) {
                isPasswordCorrect = await bcrypt.compare(dto.password, user.storedPassword);
            } else {
                const sha1Hash = crypto.createHash('sha1').update(dto.password).digest('hex').toUpperCase();
                isPasswordCorrect = (user.storedPassword.toLowerCase() === sha1Hash.toLowerCase());

                if (isPasswordCorrect) {
                    const newHashedPassword = await bcrypt.hash(dto.password, 10);
                    await this.dataSource.query(
                        `EXEC [dbo].[SP_AUTH_UPDATE_PASSWORD] @PatientId = @0, @HashedPassword = @1`,
                        [user.patientId, newHashedPassword]
                    );
                }
            }

            if (!isPasswordCorrect) {
                throw new UnauthorizedException('Contraseña incorrecta.');
            }

            // 2. Generate JWT (Using numeric PatientId as sub)
            const payload = {
                sub: user.patientId,
                email: user.email,
                identification: user.identification
            };

            return {
                success: true,
                message: 'Inicio de sesión exitoso.',
                user: {
                    id: user.patientId,
                    identification: user.identification,
                    email: user.email,
                    firstName: user.firstName,
                    middleName: user.middleName,
                    lastName: user.lastName,
                    surName: user.surName
                },
                token: this.jwtService.sign(payload),
            };

        } catch (error) {
            if (error instanceof NotFoundException || error instanceof UnauthorizedException) {
                throw error;
            }
            console.error('Login Error:', error);
            throw new InternalServerErrorException('Error interno al intentar iniciar sesión.');
        }
    }

    async registerPatient(dto: RegisterPatientDto): Promise<{ success: boolean; patientId?: string; message: string }> {
        try {
            // 1. Pre-validación: Email duplicado usando SP
            const existingUsers = await this.dataSource.query(
                `EXEC [dbo].[SP_AUTH_GET_PATIENT_BY_EMAIL] @Email = @0`,
                [dto.email]
            );

            if (existingUsers && existingUsers.length > 0) {
                throw new ConflictException('El correo electrónico ya se encuentra vinculado a otra cuenta.');
            }

            const hashedPassword = await bcrypt.hash(dto.password, 10);

            // 2. Ejecutar SP de inserción
            const parameters = [
                dto.identification, dto.identificationType, dto.firstName, dto.middleName || '',
                dto.lastName, dto.surName || '', dto.gender, dto.birthDate, dto.address,
                dto.AddressDetail || '', dto.PhoneNumber || '', dto.mobile, dto.email,
                hashedPassword, dto.eps || '', 0, dto.latitude, dto.longitude
            ];

            await this.dataSource.query(
                `EXEC [dbo].[INSERT_PATIENT_NEW] 
                @IDENTIFICATION = @0, @IDENTIFICATIONTYPE = @1, @FIRSTNAME = @2, @MIDDLENAME = @3, @LASTNAME = @4,
                @SURNAME = @5, @GENDER = @6, @BIRTHDATE = @7, @ADDRESS = @8, @ADDRESSDETAIL = @9,
                @PHONENUMBER = @10, @MOBILE = @11, @EMAIL = @12, @PASSWORD = @13, @EPS = @14,
                @FLAG = @15, @LATITUDE = @16, @LONGITUDE = @17`,
                parameters
            );

            const patientData = await this.dataSource.query(
                `EXEC [dbo].[SP_AUTH_GET_PATIENT_ID_BY_IDENTIFICATION] @Identification = @0, @Email = @1`,
                [dto.identification, dto.email]
            );

            const newPatientId = patientData[0].PatientId;

            // 3. Generar y Guardar nuevo código usando SP (Maneja limpieza previa)
            const verificationCode = Math.floor(100000 + Math.random() * 900000).toString();
            await this.dataSource.query(
                `EXEC [dbo].[SP_AUTH_MANAGE_VERIFICATION_CODE] 
                @PatientId = @0, @Code = @1, @Purpose = 0, @MinutesToExpire = 30, @Action = 'SAVE'`,
                [newPatientId, verificationCode]
            );

            await this.mailService.sendVerificationCode(dto.email, verificationCode, dto.firstName);

            return {
                success: true,
                patientId: newPatientId,
                message: 'Registro exitoso. Revisa tu correo.',
            };

        } catch (error) {
            // ... (manejo de errores igual)
            throw error;
        }
    }

    async verifyCode(patientId: number, code: string): Promise<{ success: boolean; message: string }> {
        try {
            // 1. Validate code with attempts logic (Purpose 0 = Registration)
            await this.validateCodeWithAttempts(patientId, code, 0);

            // 2. Activate the patient account using SP
            await this.dataSource.query(
                `EXEC [dbo].[SP_AUTH_SET_PATIENT_STATE] @PatientId = @0, @State = 'A'`,
                [patientId]
            );

            // 3. Delete the used code using SP
            await this.dataSource.query(
                `EXEC [dbo].[SP_AUTH_MANAGE_VERIFICATION_CODE] @PatientId = @0, @Purpose = 0, @Action = 'DELETE'`,
                [patientId]
            );

            return {
                success: true,
                message: 'Correo verificado exitosamente. Ya puedes iniciar sesión.',
            };
        } catch (error) {
            if (error instanceof UnauthorizedException) throw error;
            console.error('Verification Error:', error);
            throw new InternalServerErrorException('Error al verificar el código.');
        }
    }

    async forgotPassword(email: string): Promise<{ success: boolean; message: string }> {
        try {
            const users = await this.dataSource.query(
                `EXEC [dbo].[SP_AUTH_GET_PATIENT_BY_EMAIL] @Email = @0`,
                [email]
            );

            if (users && users.length > 0) {
                const user = users[0];
                const resetCode = Math.floor(100000 + Math.random() * 900000).toString();

                // Generar y Guardar nuevo código de recuperación usando SP
                await this.dataSource.query(
                    `EXEC [dbo].[SP_AUTH_MANAGE_VERIFICATION_CODE] 
                    @PatientId = @0, @Code = @1, @Purpose = 1, @MinutesToExpire = 15, @Action = 'SAVE'`,
                    [user.patientId, resetCode]
                );

                await this.mailService.sendPasswordResetCode(email, resetCode, user.firstName);
            }

            return { success: true, message: 'Si el correo existe, recibirás un código.' };
        } catch (error) {
            console.error('Forgot Password Error:', error);
            throw new InternalServerErrorException('Error al procesar la solicitud.');
        }
    }

    async resetPassword(email: string, code: string, newPassword: string): Promise<{ success: boolean; message: string }> {
        try {
            // 1. Find user numeric id using SP
            const users = await this.dataSource.query(
                `EXEC [dbo].[SP_AUTH_GET_PATIENT_BY_EMAIL] @Email = @0`,
                [email]
            );

            if (!users || users.length === 0) {
                throw new UnauthorizedException('Código de verificación inválido o expirado.');
            }

            const patientId = users[0].patientId;

            // 2. Validate code with attempts logic (Using PatientId)
            await this.validateCodeWithAttempts(patientId, code, 1);

            // 3. Hash and Update Password using SP
            const hashedPassword = await bcrypt.hash(newPassword, 10);
            await this.dataSource.query(
                `EXEC [dbo].[SP_AUTH_UPDATE_PASSWORD] @PatientId = @0, @HashedPassword = @1`,
                [patientId, hashedPassword]
            );

            // 4. Cleanup using SP
            await this.dataSource.query(
                `EXEC [dbo].[SP_AUTH_MANAGE_VERIFICATION_CODE] @PatientId = @0, @Purpose = 1, @Action = 'DELETE'`,
                [patientId]
            );

            return {
                success: true,
                message: 'Tu contraseña ha sido restablecida con éxito.',
            };
        } catch (error) {
            if (error instanceof UnauthorizedException) throw error;
            console.error('Reset Password Error:', error);
            throw new InternalServerErrorException('Error al restablecer la contraseña.');
        }
    }

    async verifyResetCode(email: string, code: string): Promise<{ success: boolean; message: string }> {
        try {
            // 1. Find user numeric id using SP
            const users = await this.dataSource.query(
                `EXEC [dbo].[SP_AUTH_GET_PATIENT_BY_EMAIL] @Email = @0`,
                [email]
            );

            if (!users || users.length === 0) {
                throw new UnauthorizedException('Código de verificación inválido o expirado.');
            }

            const patientId = users[0].PatientId;

            // 2. Validate code with attempts logic (Using PatientId)
            await this.validateCodeWithAttempts(patientId, code, 1);

            return {
                success: true,
                message: 'Código de verificación válido.',
            };
        } catch (error) {
            if (error instanceof UnauthorizedException) throw error;
            console.error('Verify Reset Code Error:', error);
            throw new InternalServerErrorException('Error al verificar el código.');
        }
    }

    async changePassword(patientId: number, dto: { currentPassword: string; newPassword: string }): Promise<{ success: boolean; message: string }> {
        try {
            // 1. Find user and get password hash using SP
            const users = await this.dataSource.query(
                `EXEC [dbo].[SP_AUTH_GET_PATIENT_PASSWORD_BY_ID] @PatientId = @0`,
                [patientId]
            );

            if (!users || users.length === 0) {
                throw new NotFoundException('Usuario no encontrado.');
            }

            const storedPassword = users[0].storedPassword;

            // 2. Compare current password
            const isMatch = await bcrypt.compare(dto.currentPassword, storedPassword);
            if (!isMatch) {
                throw new UnauthorizedException('La contraseña actual es incorrecta.');
            }

            // 3. Hash and update new password using SP
            const hashedPassword = await bcrypt.hash(dto.newPassword, 10);
            await this.dataSource.query(
                `EXEC [dbo].[SP_AUTH_UPDATE_PASSWORD] @PatientId = @0, @HashedPassword = @1`,
                [patientId, hashedPassword]
            );

            return {
                success: true,
                message: 'Contraseña actualizada exitosamente.',
            };

        } catch (error) {
            if (error instanceof UnauthorizedException || error instanceof NotFoundException) throw error;
            console.error('Change Password Error:', error);
            throw new InternalServerErrorException('Error al actualizar la contraseña.');
        }
    }

    private async validateCodeWithAttempts(patientId: number, code: string, purpose: number): Promise<boolean> {
        // Usamos SP para obtener el código activo
        const records = await this.dataSource.query(
            `EXEC [dbo].[SP_AUTH_GET_ACTIVE_CODE] @PatientId = @0, @Purpose = @1`,
            [patientId, purpose]
        );

        if (!records || records.length === 0) {
            throw new UnauthorizedException('Código de verificación inválido o expirado.');
        }

        const record = records[0];

        if (record.Code !== code) {
            const newAttempts = (record.Attempts || 0) + 1;

            if (newAttempts >= 5) {
                await this.dataSource.query(
                    `EXEC [dbo].[SP_AUTH_MANAGE_ATTEMPTS] @Id = @0, @Action = 'DELETE'`,
                    [record.Id]
                );
                throw new UnauthorizedException('Demasiados intentos fallidos. Solicita un nuevo código.');
            } else {
                await this.dataSource.query(
                    `EXEC [dbo].[SP_AUTH_MANAGE_ATTEMPTS] @Id = @0, @Attempts = @1, @Action = 'UPDATE'`,
                    [record.Id, newAttempts]
                );
                throw new UnauthorizedException(`Código incorrecto. Intentos restantes: ${5 - newAttempts}`);
            }
        }

        return true;
    }
}
