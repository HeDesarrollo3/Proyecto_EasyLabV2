import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as nodemailer from 'nodemailer';

@Injectable()
export class MailService {
  private transporter: nodemailer.Transporter;

  constructor(private configService: ConfigService) {
    this.transporter = nodemailer.createTransport({
      host: this.configService.get<string>('MAIL_HOST') || 'smtp.gmail.com',
      port: 465,
      secure: true, // true for 465, false for other ports
      auth: {
        user: this.configService.get<string>('MAIL_USER'),
        pass: this.configService.get<string>('MAIL_PASS'),
      },
    });
  }

  async sendVerificationCode(email: string, code: string, firstName: string) {
    const mailOptions = {
        from: `"EasyLab" <${this.configService.get<string>('MAIL_USER')}>`,
        to: email,
        subject: 'Verifica tu cuenta de EasyLab',
        html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: auto; padding: 20px; border: 1px solid #eee; border-radius: 10px;">
            <h2 style="color: #2c3e50; text-align: center;">¡Bienvenido a EasyLab, ${firstName}!</h2>
            <p style="font-size: 16px; color: #34495e;">Gracias por registrarte. Para activar tu cuenta, por favor ingresa el siguiente código de verificación en la aplicación:</p>
            <div style="background-color: #f8f9fa; padding: 20px; text-align: center; border-radius: 5px; margin: 20px 0;">
                <span style="font-size: 32px; font-weight: bold; letter-spacing: 5px; color: #e67e22;">${code}</span>
            </div>
            <p style="font-size: 14px; color: #7f8c8d; text-align: center;">Este código expirará en 24 horas.</p>
            <hr style="border: 0; border-top: 1px solid #eee; margin: 20px 0;">
            <p style="font-size: 12px; color: #bdc3c7; text-align: center;">Si no solicitaste este registro, puedes ignorar este correo.</p>
        </div>
        `,
    };

    try {
      await this.transporter.sendMail(mailOptions);
    } catch (error) {
      console.error('Error sending email:', error);
      throw new Error('No se pudo enviar el correo de verificación.');
    }
  }

  async sendPasswordResetCode(email: string, code: string, firstName: string) {
    const mailOptions = {
        from: `"EasyLab" <${this.configService.get<string>('MAIL_USER')}>`,
        to: email,
        subject: 'Recupera tu contraseña de EasyLab',
        html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: auto; padding: 20px; border: 1px solid #eee; border-radius: 10px;">
            <h2 style="color: #2c3e50; text-align: center;">Recuperación de Contraseña</h2>
            <p style="font-size: 16px; color: #34495e;">Hola ${firstName}, recibimos una solicitud para restablecer tu contraseña. Ingresa el siguiente código en la aplicación:</p>
            <div style="background-color: #f0f4f8; padding: 20px; text-align: center; border-radius: 5px; margin: 20px 0;">
                <span style="font-size: 32px; font-weight: bold; letter-spacing: 5px; color: #3498db;">${code}</span>
            </div>
            <p style="font-size: 14px; color: #7f8c8d; text-align: center;">Este código es válido por 15 minutos.</p>
            <hr style="border: 0; border-top: 1px solid #eee; margin: 20px 0;">
            <p style="font-size: 12px; color: #bdc3c7; text-align: center;">Si no solicitaste este cambio, te recomendamos cambiar tu contraseña actual por seguridad.</p>
        </div>
        `,
    };

    try {
      await this.transporter.sendMail(mailOptions);
    } catch (error) {
      console.error('Error sending password reset email:', error);
      throw new Error('No se pudo enviar el correo de recuperación.');
    }
  }
}
