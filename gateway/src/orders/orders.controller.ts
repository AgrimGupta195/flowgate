import { Body, Controller, Get, Headers, Param, Post, Req } from '@nestjs/common';
import { OrdersProxyService } from './orders.service';
import type { AuthenticatedRequest } from '../middleware/auth.middleware';

@Controller('api/v1/orders')
export class OrdersProxyController {
  constructor(private readonly ordersService: OrdersProxyService) {}

  @Post()
  create(
    @Body() body: any,
    @Req() req: AuthenticatedRequest,
    @Headers('x-request-id') requestId: string,
  ) {
    return this.ordersService.create(body, req.user!.id, requestId);
  }

  @Get()
  findAll(
    @Req() req: AuthenticatedRequest,
    @Headers('x-request-id') requestId: string,
  ) {
    return this.ordersService.findAll(req.user!.id, requestId);
  }

  @Get(':id')
  findById(
    @Param('id') id: string,
    @Req() req: AuthenticatedRequest,
    @Headers('x-request-id') requestId: string,
  ) {
    return this.ordersService.findById(id, req.user!.id, requestId);
  }
}
