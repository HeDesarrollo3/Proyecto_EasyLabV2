import { Controller, Post, Body, HttpCode, HttpStatus } from '@nestjs/common';
import { TharsisService } from './tharsis.service';
import { SearchPobladorDto } from './dto/search-poblador.dto';
import { DonacionesPobladorDto } from './dto/donaciones-poblador.dto';

@Controller('tharsis')
export class TharsisController {
  constructor(private readonly tharsisService: TharsisService) {}

  @Post('login')
  @HttpCode(HttpStatus.OK)
  async manualLogin() {
    await this.tharsisService.login();
    return {
      message: 'Conectado a Tharsis exitosamente',
    };
  }

  @Post('poblador')
  @HttpCode(HttpStatus.OK)
  async searchPoblador(@Body() searchPobladorDto: SearchPobladorDto) {
    return this.tharsisService.searchPoblador(searchPobladorDto);
  }

  @Post('poblador-detalle')
  @HttpCode(HttpStatus.OK)
  async getPobladorDetalle(@Body() dto: DonacionesPobladorDto) {
    return this.tharsisService.getPobladorDetalle(dto);
  }

  @Post('predonaciones')
  @HttpCode(HttpStatus.OK)
  async getPreDonaciones(@Body() dto: DonacionesPobladorDto) {
    return this.tharsisService.getPreDonaciones(dto);
  }

  @Post('donaciones')
  @HttpCode(HttpStatus.OK)
  async getDonaciones(@Body() dto: DonacionesPobladorDto) {
    return this.tharsisService.getDonaciones(dto);
  }
}
