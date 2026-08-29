import { Injectable } from '@nestjs/common';
import { HttpService } from '@nestjs/axios';
import { firstValueFrom } from 'rxjs';
@Injectable()
export class ProductsService {
  constructor(private readonly httpService: HttpService) {}

  async findAll(requestId: string) {
    const response = await firstValueFrom(
      this.httpService.get(process.env.PRODUCT_SERVICE_URL!, {
        headers: {
          'X-Request-ID': requestId,
        },
      }),
    );

    return response.data;
  }
}