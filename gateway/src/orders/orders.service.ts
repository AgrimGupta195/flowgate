import { Injectable } from '@nestjs/common';
import { HttpClientService } from '../services/http-client.service';

@Injectable()
export class OrdersProxyService {
  private readonly ordersUrl = process.env.ORDER_SERVICE_URL!;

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
        },
      },
    );
    return response.json();
  }
}
