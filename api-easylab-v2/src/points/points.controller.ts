import { Controller, Get, Post, Body, Patch, Param, Delete, UseGuards } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { PointsService } from './points.service';

@Controller('points')
export class PointsController {
  constructor(private readonly pointsService: PointsService) {}

  @Get('map')
  getMapPoints() {
    return this.pointsService.getMapPoints();
  }

  @UseGuards(AuthGuard('jwt'))
  @Get('admin')
  findAll() {
    return this.pointsService.findAll();
  }

  @UseGuards(AuthGuard('jwt'))
  @Post()
  async create(@Body() body: any) {
    try {
      return await this.pointsService.create(body);
    } catch (e) {
      require('fs').writeFileSync('points-error.log', e.toString() + '\\n' + (e.stack || ''));
      throw e;
    }
  }

  @UseGuards(AuthGuard('jwt'))
  @Patch(':id')
  update(@Param('id') id: string, @Body() body: any) {
    return this.pointsService.update(+id, body);
  }

  @UseGuards(AuthGuard('jwt'))
  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.pointsService.remove(+id);
  }
}
