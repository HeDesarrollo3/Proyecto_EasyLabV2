import { Entity, PrimaryGeneratedColumn, Column } from 'typeorm';

@Entity('donation_points')
export class DonationPointEntity {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ length: 100 })
  name: string;

  @Column({ length: 255 })
  address: string;

  @Column({ type: 'float' })
  latitude: number;

  @Column({ type: 'float' })
  longitude: number;

  @Column({ type: 'nvarchar', length: 20, nullable: true })
  phone: string;

  @Column({ type: 'nvarchar', length: 100, nullable: true })
  hours: string;

  @Column({ type: 'nvarchar', length: 20 })
  type: 'FIXED' | 'MOBILE';

  @Column({ type: 'int', nullable: true })
  mobileUnitId: number;

  @Column({ type: 'bit', default: true })
  isActive: boolean;
}
