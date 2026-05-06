import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { NotificationLogEntity } from './notifications.entity';
import { NotificationsGateway } from './notifications.gateway';

@Injectable()
export class NotificationsService {
  constructor(
    @InjectRepository(NotificationLogEntity)
    private logRepository: Repository<NotificationLogEntity>,
    private readonly notificationsGateway: NotificationsGateway,
  ) {}

  findAll() {
    return this.logRepository.find({ order: { sentAt: 'DESC' } });
  }

  async sendMassive(dto: { title: string; body: string; target: string }) {
    console.log(`ENVIANDO NOTIFICACIÓN MASIVA: ${dto.title} - ${dto.body}`);
    
    // Emitimos via WebSocket a todos los conectados
    this.notificationsGateway.broadcastNotification({
      title: dto.title,
      message: dto.body,
      type: 'info',
      icon: 'notifications'
    });

    const log = this.logRepository.create(dto);
    return this.logRepository.save(log);
  }
}
