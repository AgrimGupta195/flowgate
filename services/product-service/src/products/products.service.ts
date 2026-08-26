import { Injectable } from '@nestjs/common';
import type { Express } from 'express';
import { CloudinaryService } from '../cloudinary/cloudinary.service';
import { PrismaService } from '../database/prisma.service';
import { CreateProductDto } from '../dto/create-product.dto';

@Injectable()
export class ProductsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly cloudinaryService: CloudinaryService,
  ) {}

  findAll() {
    return this.prisma.product.findMany({
      orderBy: {
        createdAt: 'desc',
      },
    });
  }

  findById(id: string) {
    return this.prisma.product.findUnique({
      where: {
        id,
      },
    });
  }

  async create(createProductDto: CreateProductDto, image?: Express.Multer.File) {
    const uploadedImage = image
      ? await this.cloudinaryService.uploadImage(image)
      : undefined;

    return this.prisma.product.create({
      data: {
        ...createProductDto,
        image: uploadedImage?.secure_url,
      },
    });
  }
}