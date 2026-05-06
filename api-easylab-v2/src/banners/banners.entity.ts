import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn } from 'typeorm';

@Entity('banners')
export class BannerEntity {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ length: 100 })
  title: string;

  @Column({ type: 'nvarchar', length: 'max' })
  imageUrl: string;

  @Column({ type: 'nvarchar', length: 'max', nullable: true })
  linkUrl: string;

  @Column({ default: true })
  isActive: boolean;

  @Column({ name: 'sort_order', default: 0 })
  order: number;

  @CreateDateColumn()
  createdAt: Date;
}
