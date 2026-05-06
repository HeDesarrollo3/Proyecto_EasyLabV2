import { Entity, PrimaryGeneratedColumn, Column, UpdateDateColumn } from 'typeorm';

@Entity('mobile_units')
export class MobileUnitEntity {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ length: 100 })
  name: string;

  @Column({ length: 20 })
  plate: string;

  @Column({ default: true })
  isActive: boolean;

  @Column({ length: 50, nullable: true })
  gps_id: string;

  @Column({ type: 'float', nullable: true })
  latitude: number;

  @Column({ type: 'float', nullable: true })
  longitude: number;

  @Column({ length: 255, nullable: true })
  last_address: string;

  @Column({ length: 100, nullable: true })
  hours: string;

  @UpdateDateColumn({ name: 'last_update' })
  last_update: Date;
}
