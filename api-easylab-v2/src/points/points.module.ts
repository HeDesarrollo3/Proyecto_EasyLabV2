import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { DonationPointEntity } from './points.entity';
import { PointsService } from './points.service';
import { PointsController } from './points.controller';
import { MobilesModule } from '../mobiles/mobiles.module';
import { AuthModule } from '../auth/auth.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([DonationPointEntity]),
    MobilesModule,
    AuthModule
  ],
  controllers: [PointsController],
  providers: [PointsService],
})
export class PointsModule {}
