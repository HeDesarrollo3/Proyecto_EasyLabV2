import { Controller, Get, Post, Body, Patch, Param, Delete, UseGuards } from '@nestjs/common';
import { MobilesService } from './mobiles.service';
import { MobileUnitEntity } from './mobiles.entity';
import { AuthGuard } from '@nestjs/passport';

@Controller('mobiles')
export class MobilesController {
  constructor(private readonly mobilesService: MobilesService) {}

  @Get()
  findAll() {
    return this.mobilesService.findActiveUnits();
  }

  @UseGuards(AuthGuard('jwt'))
  @Get('units')
  findAllUnits() {
    return this.mobilesService.findAllUnits();
  }

  @UseGuards(AuthGuard('jwt'))
  @Post('units')
  createUnit(@Body() dto: Partial<MobileUnitEntity>) {
    return this.mobilesService.createUnit(dto);
  }

  @UseGuards(AuthGuard('jwt'))
  @Patch('units/:id')
  updateUnit(@Param('id') id: string, @Body() dto: Partial<MobileUnitEntity>) {
    return this.mobilesService.updateUnit(+id, dto);
  }

  @UseGuards(AuthGuard('jwt'))
  @Delete('units/:id')
  removeUnit(@Param('id') id: string) {
    return this.mobilesService.removeUnit(+id);
  }

  @UseGuards(AuthGuard('jwt'))
  @Patch('location/:id')
  updateLocation(
    @Param('id') id: string,
    @Body() body: { latitude: number; longitude: number; address: string }
  ) {
    return this.mobilesService.updateLocation(+id, body.latitude, body.longitude, body.address);
  }
}
