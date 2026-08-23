import { MiddlewareConsumer, Module } from '@nestjs/common';
import { ProductsModule } from './products/products.module';
import { RequestIdMiddleware } from './middleware/request-id.middleware';
import { LoggerModule } from 'nestjs-pino';

@Module({
  imports: [LoggerModule.forRoot({
    pinoHttp: {
      level:'info',
    }
  }),ProductsModule],
  
})
export class AppModule {
  configure(consumer:MiddlewareConsumer) {
    consumer.apply(RequestIdMiddleware).forRoutes('*');
  }
}
