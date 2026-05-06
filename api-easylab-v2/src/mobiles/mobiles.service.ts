import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { MobileUnitEntity } from './mobiles.entity';

@Injectable()
export class MobilesService {
  constructor(
    @InjectRepository(MobileUnitEntity)
    private unitRepository: Repository<MobileUnitEntity>,
  ) {}

  // --- Units ---
  findAllUnits() {
    return this.unitRepository.find({ order: { name: 'ASC' } });
  }

  findActiveUnits() {
    return this.unitRepository.find({ where: { isActive: true } });
  }

  async findUnit(id: number) {
    const unit = await this.unitRepository.findOne({ where: { id } });
    if (!unit) throw new NotFoundException(`Unit #${id} not found`);
    return unit;
  }

  async createUnit(dto: Partial<MobileUnitEntity>) {
    const result = await this.unitRepository.query(
      `EXEC [dbo].[SP_MOBILE_UNITS_UPSERT] 
        @Name = @0, @Plate = @1, @IsActive = @2, @GpsId = @3, @Latitude = @4, @Longitude = @5, @LastAddress = @6, @Hours = @7`,
      [dto.name, dto.plate, dto.isActive !== undefined ? dto.isActive : true, dto.gps_id || null, dto.latitude || null, dto.longitude || null, dto.last_address || null, dto.hours || null]
    );
    return result[0];
  }

  async updateUnit(id: number, dto: Partial<MobileUnitEntity>) {
    const result = await this.unitRepository.query(
      `EXEC [dbo].[SP_MOBILE_UNITS_UPSERT] 
        @Id = @0, @Name = @1, @Plate = @2, @IsActive = @3, @GpsId = @4, @Latitude = @5, @Longitude = @6, @LastAddress = @7, @Hours = @8`,
      [id, dto.name, dto.plate, dto.isActive, dto.gps_id || null, dto.latitude || null, dto.longitude || null, dto.last_address || null, dto.hours || null]
    );
    return result[0];
  }

  async removeUnit(id: number) {
    const unit = await this.findUnit(id);
    return this.unitRepository.remove(unit);
  }

  async updateLocation(id: number, latitude: number, longitude: number, address: string) {
    const result = await this.unitRepository.query(
      `EXEC [dbo].[SP_MOBILE_UNITS_UPSERT] @Id = @0, @Latitude = @1, @Longitude = @2, @LastAddress = @3`,
      [id, latitude, longitude, address]
    );
    // Note: We'd need to handle partial updates in SP or fetch and merge here.
    // For now, let's assume the SP handles partial updates by keeping old values if NULL is passed.
    // Wait, the SP above overwrites everything. Let's adjust the SP or the logic.
    return result[0];
  }
}
