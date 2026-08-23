import { Injectable } from '@nestjs/common';
import { HttpService } from '@nestjs/axios';
import { firstValueFrom } from 'rxjs';

@Injectable()
export class ProductsService {
  constructor(private readonly httpService: HttpService) {}

  async findAll(requestId: string) {
    const response = await firstValueFrom(
      this.httpService.get('http://localhost:3001/products', {
        headers: {
          'X-Request-ID': requestId,
        },
      }),
    );

    return response.data;
  }
}