import Redis from 'ioredis';

class RedisService {
  private redis: Redis;

  constructor() {
    this.redis = new Redis({
      host: process.env.REDIS_HOST ?? 'localhost',
      port: Number(
        process.env.REDIS_PORT ?? 6379,
      ),
    });
  }

  async increment(
    key: string,
    ttlSeconds: number,
  ) {
    const count =
      await this.redis.incr(key);

    if (count === 1) {
      await this.redis.expire(
        key,
        ttlSeconds,
      );
    }

    return count;
  }

  async ttl(key: string) {
    return this.redis.ttl(key);
  }
}

export default new RedisService();