import { Injectable, OnModuleDestroy, OnModuleInit, Logger } from '@nestjs/common';
import { Channel, ChannelModel, connect } from 'amqplib';

@Injectable()
export class RabbitMQService implements OnModuleInit, OnModuleDestroy {
  private connection: ChannelModel;
  private channel: Channel;
  private readonly logger = new Logger(RabbitMQService.name);

  async onModuleInit() {
    try {
      this.connection = await connect(
        process.env.RABBITMQ_URL ?? 'amqp://flowgate:flowgate123@localhost:5672'
      );
      this.channel = await this.connection.createChannel();
      
      // Assert the main exchange
      await this.channel.assertExchange('flowgate.events', 'topic', { durable: true });
      this.logger.log('Connected to RabbitMQ and asserted exchange flowgate.events');
    } catch (error) {
      this.logger.error('Failed to connect to RabbitMQ', error);
    }
  }

  async onModuleDestroy() {
    await this.channel?.close();
    await this.connection?.close();
  }

  publish(routingKey: string, message: any, exchange = 'flowgate.events') {
    if (!this.channel) {
      this.logger.error('Cannot publish message, channel is not initialized');
      return;
    }
    this.channel.publish(
      exchange,
      routingKey,
      Buffer.from(JSON.stringify(message)),
      { persistent: true, contentType: 'application/json' }
    );
    this.logger.log(`Published message to ${exchange} with routing key ${routingKey}`);
  }
}
