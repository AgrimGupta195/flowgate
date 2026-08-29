import {
  Request,
  Response,
  NextFunction,
} from 'express';

import redisService from '../services/redis.service';

export function rateLimitMiddleware(
  limit = 100,
  windowSeconds = 60,
) {
  return async (
    req: Request,
    res: Response,
    next: NextFunction,
  ) => {
    try {
      const userId =
        (req as any).user?.id;

      const identifier =
        userId ??
        req.ip;

      const window =
        Math.floor(
          Date.now() /
            (windowSeconds * 1000),
        );

      const key =
        `rate:${identifier}:${window}`;

      const count =
        await redisService.increment(
          key,
          windowSeconds,
        );

      const remaining =
        Math.max(
          0,
          limit - count,
        );

      res.setHeader(
        'X-RateLimit-Limit',
        limit,
      );

      res.setHeader(
        'X-RateLimit-Remaining',
        remaining,
      );

      if (count > limit) {
        const retryAfter =
          await redisService.ttl(key);

        res.setHeader(
          'Retry-After',
          Math.max(
            retryAfter,
            1,
          ),
        );

        return res.status(429).json({
          error:
            'Too many requests',
        });
      }

      next();
    } catch (error) {
      console.error(
        'Rate limiter error:',
        error,
      );

      /*
       * Fail-open for MVP.
       * If Redis is unavailable, don't
       * take the entire API down.
       */
      next();
    }
  };
}