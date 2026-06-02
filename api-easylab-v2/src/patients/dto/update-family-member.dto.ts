import { IsEmail, IsNotEmpty, IsOptional, IsString } from 'class-validator';

export class UpdateFamilyMemberDto {
    @IsEmail({}, { message: 'El correo electrónico no es válido' })
    @IsNotEmpty({ message: 'El correo electrónico es obligatorio' })
    email: string;

    @IsString()
    @IsNotEmpty({ message: 'El celular es obligatorio' })
    mobile: string;

    @IsOptional()
    @IsString()
    phoneNumber?: string;

    @IsString()
    @IsNotEmpty({ message: 'La EPS es obligatoria' })
    eps: string;
}
