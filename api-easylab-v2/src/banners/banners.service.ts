import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { BannerEntity } from './banners.entity';

@Injectable()
export class BannersService {
  constructor(
    @InjectRepository(BannerEntity)
    private bannersRepository: Repository<BannerEntity>,
  ) {}

  findAll() {
    return this.bannersRepository.find({ order: { order: 'ASC', createdAt: 'DESC' } });
  }

  findActive() {
    return this.bannersRepository.find({
      where: { isActive: true },
      order: { order: 'ASC' },
    });
  }

  async findOne(id: number) {
    const banner = await this.bannersRepository.findOne({ where: { id } });
    if (!banner) throw new NotFoundException(`Banner #${id} not found`);
    return banner;
  }

  create(dto: Partial<BannerEntity>) {
    const banner = this.bannersRepository.create(dto);
    return this.bannersRepository.save(banner);
  }

  async update(id: number, dto: Partial<BannerEntity>) {
    const banner = await this.findOne(id);
    Object.assign(banner, dto);
    return this.bannersRepository.save(banner);
  }

  async remove(id: number) {
    const banner = await this.findOne(id);
    return this.bannersRepository.remove(banner);
  }
}
