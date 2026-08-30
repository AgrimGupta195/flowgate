import { Injectable, NestMiddleware, Logger } from '@nestjs/common';
import { Request, Response, NextFunction } from 'express';
import { RedisService } from '../services/redis.service';

@Injectable()
export class RateLimitMiddleware implements NestMiddleware {
  private readonly logger = new Logger(RateLimitMiddleware.name);
  private readonly limit = 100;
  private readonly windowSeconds = 60;

  constructor(private readonly redisService: RedisService) {}

  async use(req: Request, res: Response, next: NextFunction) {
    try {
      const userId = (req as any).user?.id;
      const identifier = userId ?? req.ip;

      const window = Math.floor(Date.now() / (this.windowSeconds * 1000));
      const key = `rate:${identifier}:${window}`;

      const count = await this.redisService.increment(key, this.windowSeconds);
      const remaining = Math.max(0, this.limit - count);

      res.setHeader('X-RateLimit-Limit', this.limit);
      res.setHeader('X-RateLimit-Remaining', remaining);

      if (count > this.limit) {
        const retryAfter = await this.redisService.ttl(key);
        res.setHeader('Retry-After', Math.max(retryAfter, 1));
        return res.status(429).json({ error: 'Too many requests' });
      }

      next();
    } catch (error) {
      this.logger.warn('Rate limiter error, failing open', error);
      next();
    }
  }
}