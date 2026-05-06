import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { DonationPointEntity } from './points.entity';
import { MobilesService } from '../mobiles/mobiles.service';

@Injectable()
export class PointsService {
  constructor(
    @InjectRepository(DonationPointEntity)
    private pointsRepository: Repository<DonationPointEntity>,
    private mobilesService: MobilesService,
  ) {}

  findAll() {
    return this.pointsRepository.find();
  }

  async findOne(id: number) {
    const point = await this.pointsRepository.findOne({ where: { id } });
    if (!point) throw new NotFoundException(`Point #${id} not found`);
    return point;
  }

  async create(dto: Partial<DonationPointEntity>) {
    const result = await this.pointsRepository.query(
      `EXEC [dbo].[SP_POINTS_UPSERT] 
        @Name = @0, 
        @Address = @1, 
        @Latitude = @2, 
        @Longitude = @3, 
        @Phone = @4, 
        @Hours = @5, 
        @Type = @6, 
        @IsActive = @7`,
      [
        dto.name, 
        dto.address, 
        dto.latitude, 
        dto.longitude, 
        dto.phone || null, 
        dto.hours || null, 
        dto.type, 
        dto.isActive !== undefined ? dto.isActive : true
      ]
    );
    return result[0];
  }

  async update(id: number, dto: Partial<DonationPointEntity>) {
    const result = await this.pointsRepository.query(
      `EXEC [dbo].[SP_POINTS_UPSERT] 
        @Id = @0, 
        @Name = @1, 
        @Address = @2, 
        @Latitude = @3, 
        @Longitude = @4, 
        @Phone = @5, 
        @Hours = @6, 
        @Type = @7, 
        @IsActive = @8`,
      [
        id, 
        dto.name, 
        dto.address, 
        dto.latitude, 
        dto.longitude, 
        dto.phone || null, 
        dto.hours || null, 
        dto.type, 
        dto.isActive
      ]
    );
    return result[0];
  }

  async remove(id: number) {
    const point = await this.findOne(id);
    return this.pointsRepository.remove(point);
  }

  async getMapPoints() {
    const fixed = await this.pointsRepository.find({ where: { isActive: true, type: 'FIXED' } });
    const activeMobiles = await this.mobilesService.findActiveUnits();
    
    const mobilePoints = activeMobiles
      .filter(m => m.latitude && m.longitude) // Only those with a set location
      .map(unit => ({
        id: `mobile-${unit.id}`,
        name: unit.name,
        plate: unit.plate,
        address: unit.last_address || 'Ubicación actual',
        latitude: unit.latitude,
        longitude: unit.longitude,
        hours: unit.hours || 'Consultar disponibilidad',
        type: 'MOBILE',
      }));

    return [...fixed, ...mobilePoints];
  }
}
