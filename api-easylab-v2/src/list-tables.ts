import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { DataSource } from 'typeorm';

async function bootstrap() {
  const app = await NestFactory.createApplicationContext(AppModule);
  const dataSource = app.get(DataSource);

  try {
    console.log('--- TABLES IN DATABASE ---');
    const tables = await dataSource.query(`
      SELECT TABLE_SCHEMA, TABLE_NAME 
      FROM INFORMATION_SCHEMA.TABLES 
      WHERE TABLE_TYPE = 'BASE TABLE'
      ORDER BY TABLE_SCHEMA, TABLE_NAME
    `);
    console.log(JSON.stringify(tables, null, 2));
  } catch (error) {
    console.error('Error fetching tables:', error);
  } finally {
    await app.close();
  }
}
bootstrap();
