import { Injectable, NotFoundException, InternalServerErrorException } from '@nestjs/common';
import { DataSource } from 'typeorm';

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
                    .filter(r => r.addressId !== null) // Only include rows with addresses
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
            if (error instanceof NotFoundException) throw error;
            console.error('Get Profile Error:', error);
            throw new InternalServerErrorException('Error al obtener la información del perfil.');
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
            return { success: true, message: 'Perfil actualizado exitosamente.' };
        } catch (error) {
            throw new InternalServerErrorException('Error al actualizar el perfil.');
        }
    }
}
