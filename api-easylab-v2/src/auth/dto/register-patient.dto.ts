import { IsString, IsEmail, IsNotEmpty, IsUUID, IsEnum, MinLength, MaxLength, IsDateString, IsOptional, IsNumber } from 'class-validator';

export enum GenderEnum {
    M = 'M',
    F = 'F',
    O = 'O',
}

export class RegisterPatientDto {
    @IsString()
    @IsNotEmpty()
    @MaxLength(50)
    identification: string;

    @IsString()
    @IsNotEmpty()
    @MaxLength(5)
    identificationType: string;

    @IsString()
    @IsNotEmpty()
    @MaxLength(100)
    firstName: string;

    @IsString()
    @IsOptional()
    @MaxLength(100)
    middleName?: string;

    @IsString()
    @IsNotEmpty()
    @MaxLength(100)
    lastName: string;

    @IsString()
    @IsOptional()
    @MaxLength(100)
    surName?: string;

    @IsEnum(GenderEnum)
    @IsNotEmpty()
    gender: string;

    @IsDateString()
    @IsNotEmpty()
    birthDate: string;

    @IsString()
    @IsNotEmpty()
    @MaxLength(100)
    address: string;

    @IsString()
    @IsOptional()
    @MaxLength(200)
    AddressDetail?: string;

    @IsString()
    @IsOptional()
    @MaxLength(50)
    PhoneNumber?: string;

    @IsString()
    @IsNotEmpty()
    @MaxLength(50)
    mobile: string;

    @IsEmail()
    @IsNotEmpty()
    @MaxLength(400)
    email: string;

    @IsString()
    @MinLength(6)
    @MaxLength(100)
    password: string;

    @IsString()
    @IsOptional()
    @MaxLength(50)
    eps?: string;

    @IsNumber()
    @IsNotEmpty()
    latitude: number;

    @IsNumber()
    @IsNotEmpty()
    longitude: number;
}
