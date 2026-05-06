import {
  Controller, Get, Post, Body, Patch, Param, Delete,
  UseGuards, UseInterceptors, UploadedFile, BadRequestException
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { AuthGuard } from '@nestjs/passport';
import { BannersService } from './banners.service';
import { diskStorage } from 'multer';
import { extname } from 'path';
import * as sharp from 'sharp';
import { existsSync, mkdirSync, unlinkSync, renameSync } from 'fs';
import { join } from 'path';

@Controller('banners')
export class BannersController {
  constructor(private readonly bannersService: BannersService) {}

  @Get()
  findActive() {
    return this.bannersService.findActive();
  }

  @UseGuards(AuthGuard('jwt'))
  @Get('admin')
  findAll() {
    return this.bannersService.findAll();
  }

  @UseGuards(AuthGuard('jwt'))
  @Post()
  @UseInterceptors(FileInterceptor('image', {
    storage: diskStorage({
      destination: (req, file, cb) => {
        const uploadPath = './uploads/banners';
        if (!existsSync(uploadPath)) {
          mkdirSync(uploadPath, { recursive: true });
        }
        cb(null, uploadPath);
      },
      filename: (req, file, cb) => {
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
        cb(null, `raw-${uniqueSuffix}${extname(file.originalname)}`);
      },
    }),
    fileFilter: (req, file, cb) => {
      if (!file.mimetype.match(/\/(jpg|jpeg|png|webp)$/)) {
        return cb(new BadRequestException('Only image files are allowed!'), false);
      }
      cb(null, true);
    },
  }))
  async create(
    @Body() body: any,
    @UploadedFile() file: Express.Multer.File
  ) {
    if (!file) throw new BadRequestException('Image is required');
    
    const inputPath = file.path;
    const filename = file.filename.replace('raw-', '');
    const outputPath = join(file.destination, filename);

    try {
      // Procesamos la imagen para que tenga un formato PRO (2:1)
      await sharp(inputPath)
        .resize(1024, 512, {
          fit: 'cover', // Asegura que llene el espacio
          position: 'center' // Centra el recorte
        })
        .toFile(outputPath);

      // Eliminamos la imagen original sin procesar
      unlinkSync(inputPath);

      return this.bannersService.create({
        title: body.title,
        linkUrl: body.linkUrl,
        order: parseInt(body.order) || 0,
        isActive: body.isActive === 'true' || body.isActive === true,
        imageUrl: `/uploads/banners/${filename}`
      });
    } catch (error) {
      console.error('Error processing image:', error);
      // Si falla el procesamiento, intentamos usar la original o lanzamos error
      throw new BadRequestException('Error al procesar la imagen. Verifica el formato.');
    }
  }

  @UseGuards(AuthGuard('jwt'))
  @Patch(':id')
  update(@Param('id') id: string, @Body() body: any) {
    return this.bannersService.update(+id, body);
  }

  @UseGuards(AuthGuard('jwt'))
  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.bannersService.remove(+id);
  }
}
