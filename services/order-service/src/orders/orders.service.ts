import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../database/prisma.service';
import { CreateOrderDto } from './dto/create-order.dto';
import { RabbitMQService } from '../messaging/rabbitmq.service';

@Injectable()
export class OrdersService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly rabbitmq: RabbitMQService,
  ) {}

  async createOrder(createOrderDto: CreateOrderDto) {
    const { userId, items } = createOrderDto;

    // Calculate total price
    const totalPrice = items.reduce((total, item) => total + item.price * item.quantity, 0);

    // Use Prisma transaction to ensure order and items are created atomically
    return this.prisma.$transaction(async (tx) => {
      const order = await tx.order.create({
        data: {
          userId,
          totalPrice,
          items: {
            create: items.map(item => ({
              productId: item.productId,
              quantity: item.quantity,
              price: item.price,
            })),
          },
        },
        include: {
          items: true,
        },
      });

      // Emit event to message broker
      this.rabbitmq.publish('order.created', {
        event: 'ORDER_CREATED',
        version: 1,
        orderId: order.id,
        userId: order.userId,
        totalPrice: order.totalPrice,
        items: order.items,
        timestamp: new Date().toISOString(),
      });

      return order;
    });
  }

  async getOrders(userId: string, limit: number = 10, offset: number = 0) {
    // Optimized query with pagination and specific inclusion
    return this.prisma.order.findMany({
      where: { userId },
      take: limit,
      skip: offset,
      orderBy: { createdAt: 'desc' },
      include: {
        items: true,
      },
    });
  }

  async getOrderById(id: string) {
    const order = await this.prisma.order.findUnique({
      where: { id },
      include: { items: true },
    });

    if (!order) {
      throw new NotFoundException(`Order with ID ${id} not found`);
    }
    return order;
  }
}
