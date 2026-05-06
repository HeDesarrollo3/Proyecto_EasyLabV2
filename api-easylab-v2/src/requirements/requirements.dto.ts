import { IsString, IsBoolean, IsNumber, IsOptional, MaxLength, Min } from 'class-validator';

export class CreateRequirementDto {
    @IsString()
    @MaxLength(100)
    title: string;

    @IsString()
    @MaxLength(255)
    subtitle: string;

    @IsString()
    @IsOptional()
    @MaxLength(50)
    icon?: string;

    @IsString()
    @IsOptional()
    @MaxLength(50)
    category?: string;

    @IsNumber()
    @IsOptional()
    @Min(0)
    order?: number;

    @IsBoolean()
    @IsOptional()
    isActive?: boolean;
}

export class UpdateRequirementDto {
    @IsString()
    @IsOptional()
    @MaxLength(100)
    title?: string;

    @IsString()
    @IsOptional()
    @MaxLength(255)
    subtitle?: string;

    @IsString()
    @IsOptional()
    @MaxLength(50)
    icon?: string;

    @IsString()
    @IsOptional()
    @MaxLength(50)
    category?: string;

    @IsNumber()
    @IsOptional()
    @Min(0)
    order?: number;

    @IsBoolean()
    @IsOptional()
    isActive?: boolean;
}
