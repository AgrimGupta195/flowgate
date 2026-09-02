import { Injectable } from '@nestjs/common';
import { HttpClientService } from '../services/http-client.service';

@Injectable()
export class ProductsService {
  private readonly productUrl = process.env.PRODUCT_SERVICE_URL!;

  private readonly internalSecret =
    process.env.INTERNAL_GATEWAY_SECRET || 'super_secure_random_string';

  constructor(private readonly httpClient: HttpClientService) {}

  async findAll(requestId: string) {
    const response = await this.httpClient.request(
      `${this.productUrl}/api/v1/products`,
      {
        headers: {
          'X-Request-ID': requestId,
          'X-Internal-Secret': this.internalSecret,
        },
      },
    );
    return response.json();
  }

  async findById(id: string, requestId: string) {
    const response = await this.httpClient.request(
      `${this.productUrl}/api/v1/products/${id}`,
      {
        headers: {
          'X-Request-ID': requestId,
          'X-Internal-Secret': this.internalSecret,
        },
      },
    );
    return response.json();
  }

  async create(body: any, requestId: string) {
    const response = await this.httpClient.request(
      `${this.productUrl}/api/v1/products`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-Request-ID': requestId,
          'X-Internal-Secret': this.internalSecret,
        },
        body: JSON.stringify(body),
      },
    );
    return response.json();
  }
}