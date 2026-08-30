import { Module } from '@nestjs/common';
import { OrdersProxyController } from './orders.controller';
import { OrdersProxyService } from './orders.service';
import { HttpClientService } from '../services/http-client.service';

@Module({
  controllers: [OrdersProxyController],
  providers: [OrdersProxyService, HttpClientService],
})
export class OrdersProxyModule {}
