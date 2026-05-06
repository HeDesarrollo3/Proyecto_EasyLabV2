import { IsString, IsNotEmpty, IsOptional, IsNumber } from 'class-validator';

export class SearchPobladorDto {
  @IsString()
  @IsNotEmpty()
  idtipodocumento: string;

  @IsString()
  @IsNotEmpty()
  numerodocumento: string;

  @IsString()
  @IsOptional()
  nombrecompleto?: string = "";

  @IsString()
  @IsOptional()
  primernombre?: string = "";

  @IsString()
  @IsOptional()
  segundonombre?: string = "";

  @IsString()
  @IsOptional()
  primerapellido?: string = "";

  @IsString()
  @IsOptional()
  segundoapellido?: string = "";

  @IsString()
  @IsOptional()
  numeropaciente?: string = "";

  @IsString()
  @IsOptional()
  idexterno?: string = "";

  @IsNumber()
  @IsOptional()
  idpoblador?: number = -1;

  @IsNumber()
  @IsOptional()
  pagina?: number = 1;

  @IsNumber()
  @IsOptional()
  registros?: number = 5;
}
