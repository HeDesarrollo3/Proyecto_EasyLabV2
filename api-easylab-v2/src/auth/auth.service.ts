import {
    Injectable,
    ConflictException,
    InternalServerErrorException,
    UnauthorizedException,
    NotFoundException,
} from '@nestjs/common';

import { DataSource } from 'typeorm';
import * as bcrypt from 'bcrypt';
import * as crypto from 'crypto';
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

    async login(dto: LoginDto): Promise<{
        success: boolean;
        user?: any;
        token?: string;
        message: string;
    }> {
        try {
            // Buscar usuario
            const users = await this.dataSource.query(
                `EXEC [dbo].[SP_AUTH_GET_PATIENT_BY_EMAIL] @Email = @0`,
                [dto.email]
            );

            if (!users || users.length === 0) {
                throw new NotFoundException(
                    'El correo electrónico no se encuentra registrado.'
                );
            }

            const user = users[0];

            // Validar estado
            if (user.state === 'X') {
                throw new UnauthorizedException({
                    message:
                        'Tu cuenta aún no ha sido verificada. Por favor revisa tu correo electrónico.',
                    patientId: user.patientId
                });
            }

            const isBcrypt =
                user.storedPassword &&
                user.storedPassword.startsWith('$2b$');

            let isPasswordCorrect = false;

            // Comparar contraseña
            if (isBcrypt) {
                isPasswordCorrect = await bcrypt.compare(
                    dto.password,
                    user.storedPassword
                );
            } else {
                const sha1Hash = crypto
                    .createHash('sha1')
                    .update(dto.password)
                    .digest('hex')
                    .toUpperCase();

                isPasswordCorrect =
                    user.storedPassword.toLowerCase() ===
                    sha1Hash.toLowerCase();

                // Migrar SHA1 → Bcrypt automáticamente
                if (isPasswordCorrect) {
                    const newHashedPassword = await bcrypt.hash(
                        dto.password,
                        10
                    );

                    await this.dataSource.query(
                        `EXEC [dbo].[SP_AUTH_UPDATE_PASSWORD] 
                        @PatientId = @0, 
                        @HashedPassword = @1`,
                        [user.patientId, newHashedPassword]
                    );
                }
            }

            if (!isPasswordCorrect) {
                throw new UnauthorizedException(
                    'Contraseña incorrecta.'
                );
            }

            // JWT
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
                    mobile: user.mobile,
                    firstName: user.firstName,
                    middleName: user.middleName,
                    lastName: user.lastName,
                    surName: user.surName
                },
                token: this.jwtService.sign(payload),
            };

        } catch (error) {

            if (
                error instanceof NotFoundException ||
                error instanceof UnauthorizedException
            ) {
                throw error;
            }

            console.error('Login Error:', error);

            throw new InternalServerErrorException(
                'Error interno al intentar iniciar sesión.'
            );
        }
    }

    async registerPatient(dto: RegisterPatientDto): Promise<{
        success: boolean;
        patientId?: string;
        message: string;
    }> {
        try {

            const existingUsers = await this.dataSource.query(
                `EXEC [dbo].[SP_AUTH_GET_PATIENT_BY_EMAIL] @Email = @0`,
                [dto.email]
            );

            if (existingUsers && existingUsers.length > 0) {
                throw new ConflictException(
                    'El correo electrónico ya se encuentra vinculado a otra cuenta.'
                );
            }

            const hashedPassword = await bcrypt.hash(dto.password, 10);

            const parameters = [
                dto.identification,
                dto.identificationType,
                dto.firstName,
                dto.middleName || '',
                dto.lastName,
                dto.surName || '',
                dto.gender,
                dto.birthDate,
                dto.address,
                dto.AddressDetail || '',
                dto.PhoneNumber || '',
                dto.mobile,
                dto.email,
                hashedPassword,
                dto.eps || '',
                0,
                dto.latitude,
                dto.longitude
            ];

            await this.dataSource.query(
                `EXEC [dbo].[INSERT_PATIENT_NEW] 
                @IDENTIFICATION = @0,
                @IDENTIFICATIONTYPE = @1,
                @FIRSTNAME = @2,
                @MIDDLENAME = @3,
                @LASTNAME = @4,
                @SURNAME = @5,
                @GENDER = @6,
                @BIRTHDATE = @7,
                @ADDRESS = @8,
                @ADDRESSDETAIL = @9,
                @PHONENUMBER = @10,
                @MOBILE = @11,
                @EMAIL = @12,
                @PASSWORD = @13,
                @EPS = @14,
                @FLAG = @15,
                @LATITUDE = @16,
                @LONGITUDE = @17`,
                parameters
            );

            const patientData = await this.dataSource.query(
                `EXEC [dbo].[SP_AUTH_GET_PATIENT_ID_BY_IDENTIFICATION] 
                @Identification = @0,
                @Email = @1`,
                [dto.identification, dto.email]
            );

            const newPatientId =
                patientData[0].PatientId ||
                patientData[0].patientId;

            // Código verificación
            const verificationCode = Math.floor(
                100000 + Math.random() * 900000
            ).toString();

            await this.dataSource.query(
                `EXEC [dbo].[SP_AUTH_MANAGE_VERIFICATION_CODE]
                @PatientId = @0,
                @Code = @1,
                @Purpose = 0,
                @MinutesToExpire = 30,
                @Action = 'SAVE'`,
                [newPatientId, verificationCode]
            );

            await this.mailService.sendVerificationCode(
                dto.email,
                verificationCode,
                dto.firstName
            );

            return {
                success: true,
                patientId: newPatientId,
                message: 'Registro exitoso. Revisa tu correo.',
            };

        } catch (error) {
            throw error;
        }
    }

    async resendVerificationEmail(
        patientId: number
    ): Promise<{ success: boolean; message: string }> {
        try {
            const rows = await this.dataSource.query(
                `SELECT Email as email, FirstName as firstName, [State] as state
                 FROM Patients WHERE id = @0`,
                [patientId]
            );

            if (!rows?.length) {
                throw new NotFoundException('Paciente no encontrado.');
            }

            const patient = rows[0];

            if (patient.state === 'A') {
                throw new ConflictException(
                    'Esta cuenta ya está verificada. Puedes iniciar sesión.'
                );
            }

            const verificationCode = Math.floor(
                100000 + Math.random() * 900000
            ).toString();

            await this.dataSource.query(
                `EXEC [dbo].[SP_AUTH_MANAGE_VERIFICATION_CODE]
                @PatientId = @0,
                @Code = @1,
                @Purpose = 0,
                @MinutesToExpire = 30,
                @Action = 'SAVE'`,
                [patientId, verificationCode]
            );

            await this.mailService.sendVerificationCode(
                patient.email,
                verificationCode,
                patient.firstName
            );

            return {
                success: true,
                message: 'Código de verificación reenviado. Revisa tu correo.',
            };
        } catch (error) {
            if (
                error instanceof NotFoundException ||
                error instanceof ConflictException
            ) {
                throw error;
            }
            console.error('Resend Verification Error:', error);
            throw new InternalServerErrorException(
                'Error al reenviar el código de verificación.'
            );
        }
    }

    async verifyCode(
        patientId: number,
        code: string
    ): Promise<{ success: boolean; message: string }> {

        try {

            await this.validateCodeWithAttempts(
                patientId,
                code,
                0
            );

            await this.dataSource.query(
                `EXEC [dbo].[SP_AUTH_SET_PATIENT_STATE]
                @PatientId = @0,
                @State = 'A'`,
                [patientId]
            );

            await this.dataSource.query(
                `EXEC [dbo].[SP_AUTH_MANAGE_VERIFICATION_CODE]
                @PatientId = @0,
                @Purpose = 0,
                @Action = 'DELETE'`,
                [patientId]
            );

            return {
                success: true,
                message:
                    'Correo verificado exitosamente. Ya puedes iniciar sesión.',
            };

        } catch (error) {

            if (error instanceof UnauthorizedException) {
                throw error;
            }

            console.error('Verification Error:', error);

            throw new InternalServerErrorException(
                'Error al verificar el código.'
            );
        }
    }

    async forgotPassword(email: string): Promise<{
        success: boolean;
        message: string;
    }> {

        try {

            const users = await this.dataSource.query(
                `EXEC [dbo].[SP_AUTH_GET_PATIENT_BY_EMAIL] @Email = @0`,
                [email]
            );

            if (users && users.length > 0) {

                const user = users[0];

                const resetCode = Math.floor(
                    100000 + Math.random() * 900000
                ).toString();

                await this.dataSource.query(
                    `EXEC [dbo].[SP_AUTH_MANAGE_VERIFICATION_CODE]
                    @PatientId = @0,
                    @Code = @1,
                    @Purpose = 1,
                    @MinutesToExpire = 15,
                    @Action = 'SAVE'`,
                    [user.patientId, resetCode]
                );

                await this.mailService.sendPasswordResetCode(
                    email,
                    resetCode,
                    user.firstName
                );
            }

            return {
                success: true,
                message:
                    'Si el correo existe, recibirás un código.'
            };

        } catch (error) {

            console.error('Forgot Password Error:', error);

            throw new InternalServerErrorException(
                'Error al procesar la solicitud.'
            );
        }
    }

    async verifyResetCode(
        email: string,
        code: string
    ): Promise<{ success: boolean; message: string }> {

        try {

            const users = await this.dataSource.query(
                `EXEC [dbo].[SP_AUTH_GET_PATIENT_BY_EMAIL] @Email = @0`,
                [email]
            );

            if (!users || users.length === 0) {
                throw new UnauthorizedException(
                    'Código de verificación inválido o expirado.'
                );
            }

            const patientId =
                users[0].patientId || users[0].PatientId;

            await this.validateCodeWithAttempts(
                patientId,
                code,
                1
            );

            return {
                success: true,
                message: 'Código de verificación válido.',
            };

        } catch (error) {

            if (error instanceof UnauthorizedException) {
                throw error;
            }

            console.error('Verify Reset Code Error:', error);

            throw new InternalServerErrorException(
                'Error al verificar el código.'
            );
        }
    }

    async resetPassword(
        email: string,
        code: string,
        newPassword: string
    ): Promise<{ success: boolean; message: string }> {
        try {
            const users = await this.dataSource.query(
                `EXEC [dbo].[SP_AUTH_GET_PATIENT_BY_EMAIL] @Email = @0`,
                [email]
            );

            if (!users || users.length === 0) {
                throw new NotFoundException('Usuario no encontrado.');
            }

            const patientId = users[0].patientId || users[0].PatientId;

            // 1. Validar el código
            await this.validateCodeWithAttempts(patientId, code, 1);

            // 2. Hashear la nueva contraseña
            const hashedPassword = await bcrypt.hash(newPassword, 10);

            // 3. Actualizar la contraseña
            await this.dataSource.query(
                `EXEC [dbo].[SP_AUTH_UPDATE_PASSWORD] 
                @PatientId = @0, 
                @HashedPassword = @1`,
                [patientId, hashedPassword]
            );

            // 4. Eliminar el código usado
            await this.dataSource.query(
                `EXEC [dbo].[SP_AUTH_MANAGE_VERIFICATION_CODE]
                @PatientId = @0,
                @Purpose = 1,
                @Action = 'DELETE'`,
                [patientId]
            );

            return {
                success: true,
                message: 'Contraseña restablecida exitosamente.'
            };
        } catch (error) {
            if (error instanceof UnauthorizedException || error instanceof NotFoundException) {
                throw error;
            }
            console.error('Reset Password Error:', error);
            throw new InternalServerErrorException('Error al restablecer la contraseña.');
        }
    }

    async changePassword(
        patientId: number,
        dto: any
    ): Promise<{ success: boolean; message: string }> {
        try {
            // Obtener usuario actual para validar contraseña antigua
            // Nota: Usamos una consulta directa o un SP si existe para obtener la contraseña actual
            const users = await this.dataSource.query(
                `SELECT Password as storedPassword FROM Patients WHERE id = @0`,
                [patientId]
            );

            if (!users || users.length === 0) {
                throw new NotFoundException('Usuario no encontrado.');
            }

            const user = users[0];

            // Validar contraseña antigua
            const isPasswordCorrect = await bcrypt.compare(
                dto.currentPassword,
                user.storedPassword
            );

            if (!isPasswordCorrect) {
                throw new UnauthorizedException('La contraseña actual es incorrecta.');
            }

            // Hashear nueva contraseña
            const hashedPassword = await bcrypt.hash(dto.newPassword, 10);

            // Actualizar usando el SP existente
            await this.dataSource.query(
                `EXEC [dbo].[SP_AUTH_UPDATE_PASSWORD] 
                @PatientId = @0, 
                @HashedPassword = @1`,
                [patientId, hashedPassword]
            );

            return {
                success: true,
                message: 'Contraseña actualizada exitosamente.'
            };
        } catch (error) {
            if (error instanceof UnauthorizedException || error instanceof NotFoundException) {
                throw error;
            }
            console.error('Change Password Error:', error);
            throw new InternalServerErrorException('Error al cambiar la contraseña.');
        }
    }

    private async validateCodeWithAttempts(
        patientId: number,
        code: string,
        purpose: number
    ): Promise<boolean> {

        const records = await this.dataSource.query(
            `EXEC [dbo].[SP_AUTH_GET_ACTIVE_CODE]
            @PatientId = @0,
            @Purpose = @1`,
            [patientId, purpose]
        );

        if (!records || records.length === 0) {
            throw new UnauthorizedException(
                'Código de verificación inválido o expirado.'
            );
        }

        const record = records[0];

        if (record.Code !== code) {

            const newAttempts = (record.Attempts || 0) + 1;

            if (newAttempts >= 5) {

                await this.dataSource.query(
                    `EXEC [dbo].[SP_AUTH_MANAGE_ATTEMPTS]
                    @Id = @0,
                    @Action = 'DELETE'`,
                    [record.Id]
                );

                throw new UnauthorizedException(
                    'Demasiados intentos fallidos. Solicita un nuevo código.'
                );

            } else {

                await this.dataSource.query(
                    `EXEC [dbo].[SP_AUTH_MANAGE_ATTEMPTS]
                    @Id = @0,
                    @Attempts = @1,
                    @Action = 'UPDATE'`,
                    [record.Id, newAttempts]
                );

                throw new UnauthorizedException(
                    `Código incorrecto. Intentos restantes: ${5 - newAttempts}`
                );
            }
        }

        return true;
    }
}

