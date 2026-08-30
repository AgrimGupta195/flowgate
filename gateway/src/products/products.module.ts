import { Module } from '@nestjs/common';
import { ProductsController } from './products.controller';
import { ProductsService } from './products.service';
import { HttpClientService } from '../services/http-client.service';

@Module({
  controllers: [ProductsController],
  providers: [ProductsService, HttpClientService],
})
export class ProductsModule {}