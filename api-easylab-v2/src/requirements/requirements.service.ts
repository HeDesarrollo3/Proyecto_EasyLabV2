import { Injectable, NotFoundException, OnModuleInit } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { RequirementEntity } from './requirements.entity';
import { CreateRequirementDto, UpdateRequirementDto } from './requirements.dto';

@Injectable()
export class RequirementsService implements OnModuleInit {
    constructor(
        @InjectRepository(RequirementEntity)
        private readonly requirementsRepo: Repository<RequirementEntity>,
    ) {}

    /**
     * Seed initial data if the table is empty on module init.
     */
    async onModuleInit() {
        const count = await this.requirementsRepo.count();
        if (count === 0) {
            const seed: CreateRequirementDto[] = [
                { title: 'Edad', subtitle: 'Tener entre 18 y 65 años', icon: 'cake', category: 'General', order: 1, isActive: true },
                { title: 'Peso', subtitle: 'Pesar más de 50 kg (110 lbs)', icon: 'monitor-weight', category: 'General', order: 2, isActive: true },
                { title: 'Salud', subtitle: 'Sentirse bien y sin síntomas gripales', icon: 'health-and-safety', category: 'Salud', order: 3, isActive: true },
                { title: 'Tatuajes/Piercings', subtitle: 'Haber pasado más de 6 meses', icon: 'history', category: 'Salud', order: 4, isActive: true },
                { title: 'Alimentación', subtitle: 'Haber desayunado algo ligero', icon: 'restaurant', category: 'Cuidados', order: 5, isActive: true },
            ];
            await this.requirementsRepo.save(seed.map(r => this.requirementsRepo.create(r)));
        }
    }

    /** Public: only active requirements, ordered */
    findActive(): Promise<RequirementEntity[]> {
        return this.requirementsRepo.find({
            where: { isActive: true },
            order: { order: 'ASC' },
        });
    }

    /** Admin: all requirements */
    findAll(): Promise<RequirementEntity[]> {
        return this.requirementsRepo.find({ order: { order: 'ASC' } });
    }

    async findOne(id: number): Promise<RequirementEntity> {
        const req = await this.requirementsRepo.findOne({ where: { id } });
        if (!req) throw new NotFoundException(`Requisito #${id} no encontrado`);
        return req;
    }

    async create(dto: CreateRequirementDto): Promise<RequirementEntity> {
        const entity = this.requirementsRepo.create(dto);
        return this.requirementsRepo.save(entity);
    }

    async update(id: number, dto: UpdateRequirementDto): Promise<RequirementEntity> {
        const req = await this.findOne(id);
        Object.assign(req, dto);
        return this.requirementsRepo.save(req);
    }

    async remove(id: number): Promise<void> {
        const req = await this.findOne(id);
        await this.requirementsRepo.remove(req);
    }
}
