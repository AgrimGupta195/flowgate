import { Injectable, Logger, OnModuleInit } from '@nestjs/common';
import { RabbitMQService } from '../messaging/rabbitmq.service';
import { PrismaService } from '../database/prisma.service';

interface OrderCreatedEvent {
  event: string;
  orderId: string;
  items: Array<{ productId: string; quantity: number; price: number }>;
}

@Injectable()
export class InventoryConsumer implements OnModuleInit {
  private readonly logger = new Logger(InventoryConsumer.name);

  constructor(
    private readonly rabbitmq: RabbitMQService,
    private readonly prisma: PrismaService,
  ) {}

  async onModuleInit() {
    const channel = this.rabbitmq.channel;
    
    if (channel) {
      await channel.assertQueue('inventory.update.queue', { durable: true });
      await channel.bindQueue('inventory.update.queue', 'flowgate.events', 'order.created');

      await channel.consume('inventory.update.queue', async (message) => {
        if (!message) return;
        
        const eventData = JSON.parse(message.content.toString()) as OrderCreatedEvent;
        
        if (eventData.event === 'ORDER_CREATED') {
          try {
            // Decrement stock for each item in the order
            await this.prisma.$transaction(async (tx) => {
              for (const item of eventData.items) {
                await tx.product.update({
                  where: { id: item.productId },
                  data: {
                    stock: {
                      decrement: item.quantity,
                    },
                  },
                });
              }
            });
            this.logger.log(`Successfully updated inventory for order ${eventData.orderId}`);
            channel.ack(message);
          } catch (error) {
            this.logger.error(`Failed to update inventory for order ${eventData.orderId}`, error);
            // Optionally nack and requeue, or dead letter
            channel.nack(message, false, false); 
          }
        }
      });
      this.logger.log('InventoryConsumer initialized and listening to inventory.update.queue');
    }
  }
}
