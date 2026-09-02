import { Injectable, OnModuleDestroy, OnModuleInit, Logger } from '@nestjs/common';
import { Channel, ChannelModel, connect } from 'amqplib';

@Injectable()
export class RabbitMQService implements OnModuleInit, OnModuleDestroy {
  private connection: ChannelModel;
  public channel: Channel;
  private readonly logger = new Logger(RabbitMQService.name);

  async onModuleInit() {
    try {
      this.connection = await connect(
        process.env.RABBITMQ_URL ?? 'amqp://flowgate:flowgate123@localhost:5672'
      );
      this.channel = await this.connection.createChannel();
      
      await this.channel.assertExchange('flowgate.events', 'topic', { durable: true });
      this.logger.log('Connected to RabbitMQ');
    } catch (error) {
      this.logger.error('Failed to connect to RabbitMQ', error);
    }
  }

  async onModuleDestroy() {
    await this.channel?.close();
    await this.connection?.close();
  }
}
