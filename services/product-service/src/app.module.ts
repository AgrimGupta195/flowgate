import { MiddlewareConsumer, Module } from '@nestjs/common';
import { APP_GUARD } from '@nestjs/core';
import { ProductsModule } from './products/products.module';
import { RequestIdMiddleware } from '../middleware/request-id.middleware';
import { DatabaseModule } from './database/database.module';
import { HealthModule } from './health/health.module';
import { MessagingModule } from './messaging/messaging.module';
import { InventoryConsumer } from './consumers/inventory.consumer';
import { InternalAuthGuard } from './guards/internal-auth.guard';

@Module({
  imports: [DatabaseModule, ProductsModule, HealthModule, MessagingModule],
  providers: [
    InventoryConsumer,
    {
      provide: APP_GUARD,
      useClass: InternalAuthGuard,
    },
  ],
})
export class AppModule {
  configure(consumer: MiddlewareConsumer) {
    consumer
      .apply(RequestIdMiddleware)
      .forRoutes('*');
  }
}