import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { MobileUnitEntity } from './mobiles.entity';
import { MobilesService } from './mobiles.service';
import { MobilesController } from './mobiles.controller';
import { AuthModule } from '../auth/auth.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([MobileUnitEntity]),
    AuthModule
  ],
  controllers: [MobilesController],
  providers: [MobilesService],
  exports: [MobilesService],
})
export class MobilesModule {}
