import { Controller, Post, Body, Res, Header } from '@nestjs/common';
import * as express from 'express';
import { CertificatesService } from './certificates.service';

@Controller('certificates')
export class CertificatesController {
  constructor(private readonly certificatesService: CertificatesService) {}

  @Post('donation')
  @Header('Content-Type', 'application/pdf')
  @Header('Content-Disposition', 'attachment; filename=certificado-donacion.pdf')
  async generateCertificate(
    @Body() data: any,
    @Res() res: express.Response,
  ) {
    const { donorInfo, donationInfo, type } = data;
    
    // Preparar el objeto consolidado para el PDF
    const pdfData = {
      fullName: donorInfo.nombrecompleto || 'N/A',
      fullIdentification: `${donorInfo.idtipodocumento} - ${donorInfo.numerodocumento}`,
      date: donationInfo.fecha || 'N/A',
      bloodTypeGroup: donorInfo.abo === '0' ? 'O' : (donorInfo.abo || 'N/A'),
      bloodTypeFactor: donorInfo.rh === '+' ? 'Positivo' : (donorInfo.rh === '-' ? 'Negativo' : donorInfo.rh),
    };

    const buffer = await this.certificatesService.generateDonationCertificate(pdfData, type || 'clasico');
    
    res.set({
      'Content-Type': 'application/pdf',
      'Content-Disposition': 'attachment; filename=certificado-donacion.pdf',
      'Content-Length': buffer.length,
    });

    res.end(buffer);
  }
}
