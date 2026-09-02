import { Injectable, Logger, OnModuleInit } from '@nestjs/common';
import { RabbitMQService } from '../messaging/rabbitmq.service';
import { EmailService } from '../email/email.service';

interface OrderCreatedEvent {
  event: string;
  version: number;
  orderId: string;
  userId: string;
  totalPrice: number;
  items: any[];
  timestamp: string;
}

@Injectable()
export class OrderConsumer implements OnModuleInit {
  private readonly logger = new Logger(OrderConsumer.name);

  constructor(
    private readonly rabbitmq: RabbitMQService,
    private readonly emailService: EmailService,
  ) {}

  async onModuleInit() {
    // Assert and bind a queue specifically for order emails
    const channel = this.rabbitmq['channel']; // Hacky access for simplicity, better to expose a method in RabbitMQService
    
    if (channel) {
      await channel.assertQueue('order.email.queue', { durable: true });
      await channel.bindQueue('order.email.queue', 'flowgate.events', 'order.created');

      await channel.consume('order.email.queue', async (message) => {
        if (!message) return;
        
        const eventData = JSON.parse(message.content.toString()) as OrderCreatedEvent;
        
        if (eventData.event === 'ORDER_CREATED') {
          try {
            // Note: We need the user's email. For now, we mock it or assume it's passed.
            // Ideally, order-service fetches it or we call auth-service here.
            const userEmail = \`user-\${eventData.userId}@example.com\`; 
            await this.emailService.sendOrderConfirmationEmail(userEmail, eventData);
            channel.ack(message);
          } catch (error) {
            this.logger.error('Failed to process order email', error);
            channel.nack(message, false, false);
          }
        }
      });
      this.logger.log('OrderConsumer initialized and listening to order.email.queue');
    }
  }
}
