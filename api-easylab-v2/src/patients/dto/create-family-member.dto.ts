import { IsNotEmpty, IsString, IsOptional, IsEmail, IsNumber, IsDateString, Length } from 'class-validator';

export class CreateFamilyMemberDto {
    @IsNotEmpty()
    @IsString()
    identification: string;

    @IsNotEmpty()
    @IsString()
    @Length(1, 5)
    identificationType: string;

    @IsNotEmpty()
    @IsString()
    @Length(1, 100)
    firstName: string;

    @IsOptional()
    @IsString()
    @Length(0, 100)
    middleName?: string;

    @IsNotEmpty()
    @IsString()
    @Length(1, 100)
    lastName: string;

    @IsOptional()
    @IsString()
    @Length(0, 100)
    surName?: string;

    @IsNotEmpty()
    @IsString()
    @Length(1, 1)
    gender: string; // 'M' or 'F'

    @IsNotEmpty()
    @IsDateString()
    birthDate: string;

    @IsNotEmpty()
    @IsString()
    @Length(1, 100)
    address: string;

    @IsOptional()
    @IsString()
    @Length(0, 250)
    addressDetail?: string;

    @IsOptional()
    @IsString()
    @Length(0, 50)
    phoneNumber?: string;

    @IsNotEmpty()
    @IsString()
    @Length(1, 50)
    mobile: string;

    @IsNotEmpty()
    @IsEmail()
    @Length(1, 50)
    email: string;

    @IsNotEmpty()
    @IsString()
    @Length(1, 50)
    eps: string;

    @IsNotEmpty()
    @IsNumber()
    latitude: number;

    @IsNotEmpty()
    @IsNumber()
    longitude: number;
}
