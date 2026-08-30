import { Body, Controller, Get, Headers, Param, Post } from '@nestjs/common';
import { ProductsService } from './products.service';

@Controller('api/v1/products')
export class ProductsController {
  constructor(private readonly productsService: ProductsService) {}

  @Get()
  findAll(@Headers('x-request-id') requestId: string) {
    return this.productsService.findAll(requestId);
  }

  @Get(':id')
  findById(
    @Param('id') id: string,
    @Headers('x-request-id') requestId: string,
  ) {
    return this.productsService.findById(id, requestId);
  }

  @Post()
  create(
    @Body() body: any,
    @Headers('x-request-id') requestId: string,
  ) {
    return this.productsService.create(body, requestId);
  }
}