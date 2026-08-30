import { Injectable } from '@nestjs/common';
import { HttpClientService } from '../services/http-client.service';

@Injectable()
export class AuthProxyService {
  private readonly authUrl = process.env.AUTH_SERVICE_URL!;

  constructor(private readonly httpClient: HttpClientService) {}

  async signup(body: any, requestId: string) {
    const response = await this.httpClient.request(
      `${this.authUrl}/api/v1/auth/signup`,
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

  async login(body: any, requestId: string) {
    const response = await this.httpClient.request(
      `${this.authUrl}/api/v1/auth/login`,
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

  async verifyEmail(body: any, requestId: string) {
    const response = await this.httpClient.request(
      `${this.authUrl}/api/v1/auth/verify-email`,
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

  async refresh(body: any, requestId: string) {
    const response = await this.httpClient.request(
      `${this.authUrl}/api/v1/auth/refresh`,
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
