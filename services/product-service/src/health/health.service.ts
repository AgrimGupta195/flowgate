import {
  Injectable,
} from '@nestjs/common';
import{ PrismaService } from '../database/prisma.service';
@Injectable()
export class HealthService {
    constructor(private readonly prisma: PrismaService) {}
  getLiveness() {
    return {
      status: 'ok',
    };
  }

  async getReadiness() {
    try {
      await this.prisma.$queryRaw`SELECT 1`;

      return {
        status: 'ready',
        database: 'connected',
      };
    } catch {
      return {
        status: 'not_ready',
        database: 'unavailable',
      };
    }
  }

  async getHealth() {
   let database = 'connected';

    try {
      await this.prisma.$queryRaw`SELECT 1`;
    } catch {
      database = 'unavailable';
    }

    return {
      status:
        database === 'connected'
          ? 'healthy'
          : 'unhealthy',
      service: 'product-service',
      instance:
        process.env.HOSTNAME ?? 'unknown',
      database,
    };
  }
}