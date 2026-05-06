import { Module } from '@nestjs/common';
import { TharsisService } from './tharsis.service';
import { TharsisController } from './tharsis.controller';

@Module({
  controllers: [TharsisController],
  providers: [TharsisService],
  exports: [TharsisService],
})
export class TharsisModule {}
