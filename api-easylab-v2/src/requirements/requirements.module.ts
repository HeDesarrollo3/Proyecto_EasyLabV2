import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { RequirementEntity } from './requirements.entity';
import { RequirementsService } from './requirements.service';
import { RequirementsController } from './requirements.controller';
import { AuthModule } from '../auth/auth.module';

@Module({
    imports: [
        TypeOrmModule.forFeature([RequirementEntity]),
        AuthModule
    ],
    controllers: [RequirementsController],
    providers: [RequirementsService],
    exports: [RequirementsService],
})
export class RequirementsModule {}
