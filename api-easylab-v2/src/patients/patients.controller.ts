import {
    Controller,
    Get,
    Post,
    Patch,
    Delete,
    Body,
    Request,
    Param,
    ParseIntPipe,
    UseGuards,
    HttpCode,
    HttpStatus
} from '@nestjs/common';

import { AuthGuard } from '@nestjs/passport';

import { PatientsService } from './patients.service';

import { UpdateProfileDto } from './dto/update-profile.dto';
import { CreateFamilyMemberDto } from './dto/create-family-member.dto';
import { UpdateFamilyMemberDto } from './dto/update-family-member.dto';

@Controller('patients')
@UseGuards(AuthGuard('jwt'))
export class PatientsController {

    constructor(
        private readonly patientsService: PatientsService
    ) { }

    @Post('profile-data')
    @HttpCode(HttpStatus.OK)
    async getProfile(@Request() req: any) {

        // req.user.patientId viene desde JwtStrategy
        return this.patientsService.getProfile(
            req.user.patientId
        );
    }

    @Patch('update-profile')
    @HttpCode(HttpStatus.OK)
    async updateProfile(
        @Request() req: any,
        @Body() updateDto: UpdateProfileDto
    ) {

        return this.patientsService.updateProfile(
            req.user.patientId,
            updateDto
        );
    }

    // =========================
    // FAMILIARES
    // =========================

    @Post('family')
    @HttpCode(HttpStatus.CREATED)
    async addFamilyMember(
        @Request() req: any,
        @Body() createDto: CreateFamilyMemberDto
    ) {

        return this.patientsService.createFamilyMember(
            req.user.patientId,
            createDto
        );
    }

    @Get('family')
    @HttpCode(HttpStatus.OK)
    async getFamilyMembers(@Request() req: any) {

        return this.patientsService.getMinorFamilyMembers(
            req.user.patientId
        );
    }

    @Get('family/:id')
    @HttpCode(HttpStatus.OK)
    async getFamilyMember(
        @Request() req: any,
        @Param('id', ParseIntPipe) id: number
    ) {

        const member =
            await this.patientsService.getFamilyMember(
                req.user.patientId,
                id
            );

        if (!member) {
            return {
                success: false,
                message:
                    'Familiar no encontrado o no pertenece a su cuenta.'
            };
        }

        return member;
    }

    @Patch('family/:id')
    @HttpCode(HttpStatus.OK)
    async updateFamilyMember(
        @Request() req: any,
        @Param('id', ParseIntPipe) id: number,
        @Body() updateDto: UpdateFamilyMemberDto
    ) {

        return this.patientsService.updateFamilyMember(
            req.user.patientId,
            id,
            updateDto
        );
    }

    @Delete('family/:id')
    @HttpCode(HttpStatus.OK)
    async deleteFamilyMember(
        @Request() req: any,
        @Param('id', ParseIntPipe) id: number
    ) {

        return this.patientsService.deleteFamilyMember(
            req.user.patientId,
            id
        );
    }
}