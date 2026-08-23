import { MiddlewareConsumer, Module } from '@nestjs/common';
import { ProductsModule } from './products/products.module';
import { RequestIdMiddleware } from '../middleware/request-id.middleware';
import { DatabaseModule } from './database/database.module';

@Module({
  imports: [DatabaseModule, ProductsModule],
})
export class AppModule {
  configure(consumer: MiddlewareConsumer) {
    consumer
      .apply(RequestIdMiddleware)
      .forRoutes('*');
  }
}