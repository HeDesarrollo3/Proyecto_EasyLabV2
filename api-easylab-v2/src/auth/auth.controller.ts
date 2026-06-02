import { Controller, Post, Body, HttpCode, HttpStatus, UseGuards, Request } from '@nestjs/common';
import { AuthService } from './auth.service';
import { RegisterPatientDto } from './dto/register-patient.dto';
import { LoginDto } from './dto/login.dto';
import { ChangePasswordDto } from './dto/change-password.dto';
import { AuthGuard } from '@nestjs/passport';

@Controller('auth')
export class AuthController {
    constructor(private readonly authService: AuthService) { }

    @Post('register')
    @HttpCode(HttpStatus.CREATED)
    async registerAppPatient(@Body() registerPatientDto: RegisterPatientDto) {
        return this.authService.registerPatient(registerPatientDto);
    }

    @Post('login')
    @HttpCode(HttpStatus.OK)
    async login(@Body() loginDto: LoginDto) {
        return this.authService.login(loginDto);
    }

    @Post('verify-email')
    @HttpCode(HttpStatus.OK)
    async verifyEmail(@Body() body: { patientId: number; code: string }) {
        return this.authService.verifyCode(body.patientId, body.code);
    }

    @Post('resend-verification')
    @HttpCode(HttpStatus.OK)
    async resendVerification(@Body() body: { patientId: number }) {
        return this.authService.resendVerificationEmail(body.patientId);
    }

    @Post('forgot-password')
    @HttpCode(HttpStatus.OK)
    async forgotPassword(@Body('email') email: string) {
        return this.authService.forgotPassword(email);
    }

    @Post('reset-password')
    @HttpCode(HttpStatus.OK)
    async resetPassword(@Body() body: { email: string; code: string; newPassword: string }) {
        return this.authService.resetPassword(body.email, body.code, body.newPassword);
    }

    @Post('verify-reset-code')
    @HttpCode(HttpStatus.OK)
    async verifyResetCode(@Body() body: { email: string; code: string }) {
        return this.authService.verifyResetCode(body.email, body.code);
    }

    @UseGuards(AuthGuard('jwt'))
    @Post('change-password')
    @HttpCode(HttpStatus.OK)
    async changePassword(@Request() req: any, @Body() changePasswordDto: ChangePasswordDto) {
        return this.authService.changePassword(req.user.patientId, changePasswordDto);
    }
}
