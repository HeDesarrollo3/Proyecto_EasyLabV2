import { Controller, Get, Post, Body, UseGuards } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { NotificationsService } from './notifications.service';

@Controller('notifications')
export class NotificationsController {
  constructor(private readonly notificationsService: NotificationsService) {}

  @Get('history')
  findAll() {
    return this.notificationsService.findAll();
  }

  @UseGuards(AuthGuard('jwt'))
  @Post('send')
  sendMassive(@Body() body: any) {
    return this.notificationsService.sendMassive(body);
  }
}
