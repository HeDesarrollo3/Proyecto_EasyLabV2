import { IsNumber, IsNotEmpty, IsOptional } from 'class-validator';

export class DonacionesPobladorDto {
  @IsNumber()
  @IsNotEmpty()
  idpoblador: number;

  @IsNumber()
  @IsOptional()
  pagina?: number = 1;

  @IsNumber()
  @IsOptional()
  registros?: number = 10;
}
