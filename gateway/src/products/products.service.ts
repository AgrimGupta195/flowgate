import { Injectable } from '@nestjs/common';
import { HttpClientService } from '../services/http-client.service';

@Injectable()
export class ProductsService {
  private readonly productUrl = process.env.PRODUCT_SERVICE_URL!;

  constructor(private readonly httpClient: HttpClientService) {}

  async findAll(requestId: string) {
    const response = await this.httpClient.request(
      `${this.productUrl}/products`,
      {
        headers: { 'X-Request-ID': requestId },
      },
    );
    return response.json();
  }

  async findById(id: string, requestId: string) {
    const response = await this.httpClient.request(
      `${this.productUrl}/products/${id}`,
      {
        headers: { 'X-Request-ID': requestId },
      },
    );
    return response.json();
  }

  async create(body: any, requestId: string) {
    const response = await this.httpClient.request(
      `${this.productUrl}/products`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-Request-ID': requestId,
        },
        body: JSON.stringify(body),
      },
    );
    return response.json();
  }
}