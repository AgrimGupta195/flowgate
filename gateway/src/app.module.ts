import { MiddlewareConsumer, Module, RequestMethod } from '@nestjs/common';
import { LoggerModule } from 'nestjs-pino';
import { ProductsModule } from './products/products.module';
import { AuthProxyModule } from './auth/auth.module';
import { OrdersProxyModule } from './orders/orders.module';
import { RedisModule } from './services/redis.module';
import { HttpClientService } from './services/http-client.service';
import { RequestIdMiddleware } from './middleware/request-id.middleware';
import { RateLimitMiddleware } from './middleware/rateLimit.middleware';
import { AuthMiddleware } from './middleware/auth.middleware';

@Module({
  imports: [
    LoggerModule.forRoot({
      pinoHttp: {
        level: 'info',
      },
    }),
    RedisModule,
    ProductsModule,
    AuthProxyModule,
    OrdersProxyModule,
  ],
  providers: [HttpClientService],
  exports: [HttpClientService],
})
export class AppModule {
  configure(consumer: MiddlewareConsumer) {
    // Request ID on all routes
    consumer.apply(RequestIdMiddleware).forRoutes('*');

    // Rate limiting on all API routes
    consumer
      .apply(RateLimitMiddleware)
      .forRoutes({ path: 'api/*', method: RequestMethod.ALL });

    // Auth middleware on protected routes (products, orders) — NOT on auth routes
    consumer
      .apply(AuthMiddleware)
      .forRoutes(
        { path: 'api/v1/products', method: RequestMethod.POST },
        { path: 'api/v1/orders', method: RequestMethod.ALL },
        { path: 'api/v1/orders/*', method: RequestMethod.ALL },
      );
  }
}
