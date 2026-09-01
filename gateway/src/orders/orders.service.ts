import { Injectable } from '@nestjs/common';
import { HttpClientService } from '../services/http-client.service';

@Injectable()
export class OrdersProxyService {
  private readonly ordersUrl = process.env.ORDER_SERVICE_URL!;
  private readonly internalSecret = process.env.INTERNAL_GATEWAY_SECRET || 'super_secure_random_string';

  constructor(private readonly httpClient: HttpClientService) {}

  async create(body: any, userId: string, requestId: string) {
    const response = await this.httpClient.request(
      `${this.ordersUrl}/api/v1/orders`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-Request-ID': requestId,
          'X-User-ID': userId,
          'X-Internal-Secret': this.internalSecret,
        },
        body: JSON.stringify(body),
      },
    );
    return response.json();
  }

  async findAll(userId: string, requestId: string) {
    const response = await this.httpClient.request(
      `${this.ordersUrl}/api/v1/orders`,
      {
        headers: {
          'X-Request-ID': requestId,
          'X-User-ID': userId,
          'X-Internal-Secret': this.internalSecret,
        },
      },
    );
    return response.json();
  }

  async findById(id: string, userId: string, requestId: string) {
    const response = await this.httpClient.request(
      `${this.ordersUrl}/api/v1/orders/${id}`,
      {
        headers: {
          'X-Request-ID': requestId,
          'X-User-ID': userId,
          'X-Internal-Secret': this.internalSecret,
        },
      },
    );
    return response.json();
  }
}
