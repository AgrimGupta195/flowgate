import {
  Injectable,
  GatewayTimeoutException,
  ServiceUnavailableException,
} from '@nestjs/common';
import { CircuitBreaker } from './circuit-breaker';

@Injectable()
export class HttpClientService {
  private circuitBreakers = new Map<string, CircuitBreaker>();

  private getCircuitBreaker(url: string): CircuitBreaker {
    // Extract origin (e.g., http://auth-service:3001) to group requests per service
    let origin: string;
    try {
      origin = new URL(url).origin;
    } catch {
      origin = url; // Fallback
    }

    if (!this.circuitBreakers.has(origin)) {
      this.circuitBreakers.set(
        origin,
        new CircuitBreaker({ failureThreshold: 5, resetTimeout: 10000 }),
      );
    }

    return this.circuitBreakers.get(origin)!;
  }

  async request<T>(
    url: string,
    options: RequestInit = {},
    timeoutMs = 2000,
  ): Promise<Response> {
    const cb = this.getCircuitBreaker(url);
    const controller = new AbortController();

    const timeout = setTimeout(() => {
      controller.abort();
    }, timeoutMs);

    try {
      return await cb.execute(async () => {
        const response = await fetch(url, {
          ...options,
          signal: controller.signal,
        });
        
        // Optionally, we could treat 5xx as a failure for the circuit breaker:
        // if (!response.ok && response.status >= 500) throw new Error(`HTTP_500`);
        // But for now, we'll only trip on network errors or timeouts.

        return response;
      });
    } catch (error) {
      if (error instanceof Error) {
        if (error.message === 'CIRCUIT_OPEN') {
          throw new ServiceUnavailableException(
            'Service temporarily unavailable (Circuit Open)',
          );
        }
        if (error.name === 'AbortError') {
          throw new GatewayTimeoutException('Downstream service timed out');
        }
      }
      throw error;
    } finally {
      clearTimeout(timeout);
    }
  }
}