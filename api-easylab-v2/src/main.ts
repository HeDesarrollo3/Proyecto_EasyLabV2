import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import { AppModule } from './app.module';
import { TransformInterceptor } from './common/interceptors/transform.interceptor';
import { HttpExceptionFilter } from './common/filters/http-exception.filter';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  // Unified Response Contract (Success)
  app.useGlobalInterceptors(new TransformInterceptor());

  // Unified Response Contract (Error)
  app.useGlobalFilters(new HttpExceptionFilter());

  // Enable global validation using class-validator
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true, // Automatically strip non-whitelisted properties
      forbidNonWhitelisted: false, // Don't throw error if non-whitelisted properties are present
      transform: true, // Automatically transform payloads to be objects typed according to their DTO classes
    }),
  );

  app.enableCors(); // Always useful to enable early on


  // await app.listen(process.env.PORT ?? 3000);
  await app.listen(3000, '0.0.0.0');

}
bootstrap();
