import { Controller, Post, Patch, Body, Request, UseGuards, HttpCode, HttpStatus } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { PatientsService } from './patients.service';
import { UpdateProfileDto } from './dto/update-profile.dto';

@Controller('patients')
@UseGuards(AuthGuard('jwt'))
export class PatientsController {
    constructor(private readonly patientsService: PatientsService) { }

    @Post('profile-data')
    @HttpCode(HttpStatus.OK)
    async getProfile(@Request() req: any) {
        // req.user.patientId is set by JwtStrategy (numeric bigint)
        return this.patientsService.getProfile(req.user.patientId);
    }

    @Patch('update-profile')
    @HttpCode(HttpStatus.OK)
    async updateProfile(@Request() req: any, @Body() updateDto: UpdateProfileDto) {
        return this.patientsService.updateProfile(req.user.patientId, updateDto);
    }
}
