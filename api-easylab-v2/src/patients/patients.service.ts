import { Injectable, NotFoundException, InternalServerErrorException, BadRequestException } from '@nestjs/common';
import { DataSource } from 'typeorm';
import { CreateFamilyMemberDto } from './dto/create-family-member.dto';

@Injectable()
export class PatientsService {
    constructor(private dataSource: DataSource) { }

    async getProfile(patientId: number): Promise<any> {
        try {
            // 1. Fetch patient and addresses using the Stored Procedure
            const results = await this.dataSource.query(
                `EXEC [dbo].[GET_PATIENT_PROFILE_INFO] @PatientId = @0`,
                [patientId]
            );

            if (!results || results.length === 0) {
                throw new NotFoundException('Perfil de paciente no encontrado.');
            }

            // 2. Map flat results to nested object
            const first = results[0];

            const profile = {
                id: first.id,
                identification: first.identification,
                identificationType: first.identificationType,
                firstName: first.firstName,
                middleName: first.middleName,
                lastName: first.lastName,
                surName: first.surName,
                email: first.email,
                mobile: first.mobile,
                phoneNumber: first.phoneNumber,
                birthDate: first.birthDate,
                gender: first.gender,
                eps: first.eps,
                addresses: results
                    .filter(r => r.addressId !== null)
                    .map(r => ({
                        id: r.addressId,
                        address: r.street,
                        detail: r.detail,
                        latitude: r.latitude,
                        longitude: r.longitude,
                        state: r.addressState
                    }))
            };

            return profile;

        } catch (error) {
            if (error instanceof NotFoundException) {
                throw error;
            }

            console.error('Get Profile Error:', error);

            throw new InternalServerErrorException(
                'Error al obtener la información del perfil.'
            );
        }
    }

    async updateProfile(patientId: number, data: any): Promise<any> {
        try {
            await this.dataSource.query(
                `EXEC [dbo].[UPDATE_PATIENT_PROFILE] 
                @PatientId = @0, 
                @Mobile = @1,
                @PhoneNumber = @2,
                @Eps = @3`,
                [
                    patientId,
                    data.mobile || null,
                    data.phoneNumber || null,
                    data.eps || null
                ]
            );

            return {
                success: true,
                message: 'Perfil actualizado exitosamente.'
            };

        } catch (error) {
            console.error('Update Profile Error:', error);

            throw new InternalServerErrorException(
                'Error al actualizar el perfil.'
            );
        }
    }

    async createFamilyMember(
        ownerId: number,
        dto: CreateFamilyMemberDto
    ): Promise<any> {
        try {
            const result = await this.dataSource.query(
                `EXEC [dbo].[INSERT_FAMILY_MEMBER] 
                    @OWNER_ID = @0,
                    @IDENTIFICATION = @1,
                    @IDENTIFICATIONTYPE = @2,
                    @FIRSTNAME = @3,
                    @MIDDLENAME = @4,
                    @LASTNAME = @5,
                    @SURNAME = @6,
                    @GENDER = @7,
                    @BIRTHDATE = @8,
                    @ADDRESS = @9,
                    @ADDRESSDETAIL = @10,
                    @PHONENUMBER = @11,
                    @MOBILE = @12,
                    @EMAIL = @13,
                    @EPS = @14,
                    @LATITUDE = @15,
                    @LONGITUDE = @16`,
                [
                    ownerId,
                    dto.identification,
                    dto.identificationType,
                    dto.firstName,
                    dto.middleName || null,
                    dto.lastName,
                    dto.surName || null,
                    dto.gender,
                    dto.birthDate,
                    dto.address,
                    dto.addressDetail || null,
                    dto.phoneNumber || null,
                    dto.mobile,
                    dto.email,
                    dto.eps,
                    dto.latitude,
                    dto.longitude
                ]
            );

            return {
                success: true,
                message: 'Familiar registrado exitosamente.',
                newPatientUserId: result[0]?.NewPatientUserId
            };

        } catch (error) {
            // Manejar errores SQL personalizados
            if (
                error.number === 50000 ||
                error.message?.includes('familiar ya') ||
                error.message?.includes('No es posible') ||
                error.message?.includes('ubicación')
            ) {
                throw new BadRequestException(error.message);
            }

            console.error('Create Family Member Error:', error);

            throw new InternalServerErrorException(
                'Error al registrar el familiar.'
            );
        }
    }

    async getMinorFamilyMembers(ownerId: number): Promise<any> {
        try {
            const members = await this.dataSource.query(
                `EXEC [dbo].[LIST_MINOR_FAMILY_MEMBERS] @OWNER_ID = @0`,
                [ownerId]
            );

            return members;

        } catch (error) {
            console.error('List Minor Family Members Error:', error);

            throw new InternalServerErrorException(
                'Error al obtener el listado de familiares.'
            );
        }
    }

    async getFamilyMember(
        ownerId: number,
        patientUserId: number
    ): Promise<any> {
        try {
            const results = await this.dataSource.query(
                `EXEC [dbo].[GET_FAMILY_MEMBER_DETAILS] 
                @OWNER_ID = @0, 
                @PATIENT_USER_ID = @1`,
                [ownerId, patientUserId]
            );

            if (!results || results.length === 0) {
                return null;
            }

            return results[0];

        } catch (error) {
            console.error('Get Family Member Detail Error:', error);

            throw new InternalServerErrorException(
                'Error al obtener el detalle del familiar.'
            );
        }
    }

    async updateFamilyMember(
        ownerId: number,
        patientUserId: number,
        data: any
    ): Promise<any> {
        try {
            await this.dataSource.query(
                `EXEC [dbo].[UPDATE_FAMILY_MEMBER] 
                @OWNER_ID = @0, 
                @PATIENT_USER_ID = @1,
                @EMAIL = @2,
                @MOBILE = @3,
                @PHONENUMBER = @4,
                @EPS = @5`,
                [
                    ownerId,
                    patientUserId,
                    data.email,
                    data.mobile,
                    data.phoneNumber || null,
                    data.eps
                ]
            );

            return {
                success: true,
                message: 'Familiar actualizado exitosamente.'
            };

        } catch (error) {
            if (error.number === 50000) {
                throw new BadRequestException(error.message);
            }

            console.error('Update Family Member Error:', error);

            throw new InternalServerErrorException(
                'Error al actualizar el familiar.'
            );
        }
    }

    async deleteFamilyMember(
        ownerId: number,
        patientUserId: number
    ): Promise<any> {
        try {
            await this.dataSource.query(
                `EXEC [dbo].[DELETE_FAMILY_MEMBER] 
                @OWNER_ID = @0, 
                @PATIENT_USER_ID = @1`,
                [ownerId, patientUserId]
            );

            return {
                success: true,
                message: 'Familiar eliminado correctamente.'
            };

        } catch (error) {
            if (error.number === 50000) {
                throw new BadRequestException(error.message);
            }

            console.error('Delete Family Member Error:', error);

            throw new InternalServerErrorException(
                'Error al eliminar el familiar.'
            );
        }
    }
}

