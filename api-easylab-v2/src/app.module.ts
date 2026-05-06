import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { AuthModule } from './auth/auth.module';
import { MailModule } from './mail/mail.module';
import { PatientsModule } from './patients/patients.module';
import { TharsisModule } from './tharsis/tharsis.module';
import { CertificatesModule } from './certificates/certificates.module';
import { RequirementsModule } from './requirements/requirements.module';
import { BannersModule } from './banners/banners.module';
import { MobilesModule } from './mobiles/mobiles.module';
import { PointsModule } from './points/points.module';
import { NotificationsModule } from './notifications/notifications.module';
import { ServeStaticModule } from '@nestjs/serve-static';
import { join } from 'path';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
    }),
    ServeStaticModule.forRoot({
      rootPath: join(__dirname, '..', 'uploads'),
      serveRoot: '/uploads',
    }),
    TypeOrmModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => {
        const port = configService.get<string>('DB_PORT');
        return {
          type: 'mssql',
          host: configService.get<string>('DB_HOST'),
          port: port ? parseInt(port, 10) : undefined,
          username: configService.get<string>('DB_USERNAME'),
          password: configService.get<string>('DB_PASSWORD'),
          database: configService.get<string>('DB_DATABASE'),
          entities: [__dirname + '/**/*.entity{.ts,.js}'],
          synchronize: false,         // ¡IMPORTANTE! Mantén en false para bases de datos existentes
          extra: {
            trustServerCertificate: true,
          },
          options: {
            encrypt: false,
            trustServerCertificate: true,
          },
          logging: ['query', 'error']
        };
      }
    }),
    AuthModule,
    MailModule,
    PatientsModule,
    TharsisModule,
    CertificatesModule,
    RequirementsModule,
    BannersModule,
    MobilesModule,
    PointsModule,
    NotificationsModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule { }