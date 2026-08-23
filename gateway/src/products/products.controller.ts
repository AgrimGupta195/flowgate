import { Controller, Get, Headers } from '@nestjs/common';
import { ProductsService } from './products.service';

@Controller('api/v1/products')
export class ProductsController {
  constructor(
    private readonly productsService: ProductsService,
  ) {}

  @Get()
  findAll(@Headers('x-request-id') requestId: string) {
    return this.productsService.findAll(requestId);
  }
}