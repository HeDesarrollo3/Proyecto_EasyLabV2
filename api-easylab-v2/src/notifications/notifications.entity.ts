import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn } from 'typeorm';

@Entity('notifications_log')
export class NotificationLogEntity {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ length: 100 })
  title: string;

  @Column({ type: 'nvarchar', length: 'max' })
  body: string;

  @CreateDateColumn()
  sentAt: Date;

  @Column({ length: 50, default: 'ALL' })
  target: string;
}
