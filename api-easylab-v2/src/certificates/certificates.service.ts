import { Injectable, Logger, NotFoundException } from '@nestjs/common';
import PDFDocument = require('pdfkit');
import * as fs from 'fs';
import * as path from 'path';

@Injectable()
export class CertificatesService {
  private readonly logger = new Logger(CertificatesService.name);
  private readonly templatesPath = path.join(process.cwd(), 'assets', 'templates');

  async generateDonationCertificate(data: any, type: 'hemoclasificacion' | 'clasico' | 'oro'): Promise<Buffer> {
    return new Promise((resolve, reject) => {
      const doc = new PDFDocument({
        size: 'LETTER',
        margins: { top: 0, left: 0, bottom: 0, right: 0 },
      });

      const buffers: Buffer[] = [];
      doc.on('data', buffers.push.bind(buffers));
      doc.on('end', () => resolve(Buffer.concat(buffers)));
      doc.on('error', (err) => reject(err));

      const templateFile = `${type}.png`;
      const templatePath = path.join(this.templatesPath, templateFile);
      const signaturePath = path.join(this.templatesPath, 'firma.png');

      // 1. Fondo del Certificado
      if (fs.existsSync(templatePath)) {
        doc.image(templatePath, 0, 0, { width: 612, height: 792 });
      } else {
        this.logger.warn(`Template not found: ${templatePath}. Generating without background.`);
        doc.rect(50, 50, 512, 692).stroke();
        doc.fontSize(20).text('CERTIFICADO DE DONACIÓN', 0, 100, { align: 'center' });
      }

      // 2. Firma
      if (fs.existsSync(signaturePath)) {
        // En C#: jpgFirma.SetAbsolutePosition(58, 653);
        // En PDFKit (y = 792 - 653 = 139)
        doc.image(signaturePath, 58, 139, { width: 100 });
      }

      // 3. Texto según el tipo y coordenadas (Convertidas para el nuevo template de dos caras)
      const pageHeight = 792;
      const pageWidth = 612;

      // Estilo para los datos
      doc.font('Helvetica-Bold').fontSize(16).fillColor('#ef4444'); // Rojo para que resalte

      // Combinar Grupo y Factor
      const fullBloodType = `${data.bloodTypeGroup} ${data.bloodTypeFactor}`;

      // Coordenadas calculadas para la mitad inferior (Reverso del carnet)
      // Nombre Completo (Desplazado a la derecha de "Nombre:")
      doc.text(data.fullName.toUpperCase(), 180, 545, { width: 380, align: 'left' });
      
      // Identificación (Desplazado a la derecha de "Cédula")
      doc.text(data.fullIdentification, 165, 630, { width: 380, align: 'left' });
      
      // Grupo Sanguíneo (Desplazado a la derecha de la etiqueta)
      doc.fontSize(14).text(fullBloodType, 150, 710, { width: 180, align: 'left' }); 
      
      // Fecha de Donación (Desplazado a la derecha de la etiqueta)
      doc.text(data.date, 470, 710, { width: 180, align: 'left' });

      doc.end();
    });
  }
}
