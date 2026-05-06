import {
    Entity,
    PrimaryGeneratedColumn,
    Column,
    CreateDateColumn,
    UpdateDateColumn,
} from 'typeorm';

@Entity('donation_requirements')
export class RequirementEntity {
    @PrimaryGeneratedColumn()
    id: number;

    @Column({ length: 100 })
    title: string;

    @Column({ length: 255 })
    subtitle: string;

    @Column({ length: 50, default: 'check-circle' })
    icon: string;

    @Column({ length: 50, default: 'General' })
    category: string;

    @Column({ name: 'sort_order', default: 0 })
    order: number;

    @Column({ name: 'is_active', default: true })
    isActive: boolean;

    @CreateDateColumn({ name: 'created_at' })
    createdAt: Date;

    @UpdateDateColumn({ name: 'updated_at' })
    updatedAt: Date;
}
