import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { DataSource } from 'typeorm';

async function bootstrap() {
  const app = await NestFactory.createApplicationContext(AppModule);
  const dataSource = app.get(DataSource);

  console.log('--- ESTRUCTURA DE LA TABLA PATIENT ---');
  const patientCols = await dataSource.query(`
    SELECT COLUMN_NAME, DATA_TYPE 
    FROM INFORMATION_SCHEMA.COLUMNS 
    WHERE TABLE_NAME = 'Patient' AND TABLE_SCHEMA = 'Domicilios'
  `);
  console.log(JSON.stringify(patientCols, null, 2));

  console.log('--- ESTRUCTURA DE LA TABLA GEOADDRESS ---');
  const geoCols = await dataSource.query(`
    SELECT COLUMN_NAME, DATA_TYPE 
    FROM INFORMATION_SCHEMA.COLUMNS 
    WHERE TABLE_NAME = 'GEOADDRESS'
  `);
  console.log(JSON.stringify(geoCols, null, 2));

  await app.close();
}
bootstrap();
