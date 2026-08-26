import {
  Injectable,
  OnModuleDestroy,
  OnModuleInit,
} from '@nestjs/common';
import {
  Channel,
  ChannelModel,
  ConsumeMessage,
  connect,
} from 'amqplib';

export interface OtpEmailEvent {
  event: string;
  version: number;
  messageId: string;
  attempt?: number;
  email: string;
  otp: string;
  expiresIn: number;
}

@Injectable()
export class RabbitMQService
  implements OnModuleInit, OnModuleDestroy
{
  private connection: ChannelModel;
  private channel: Channel;

  async onModuleInit() {
    this.connection = await connect(
      process.env.RABBITMQ_URL ??
        'amqp://flowgate:flowgate123@localhost:5672',
    );

    this.channel =
      await this.connection.createChannel();

    // Main exchange
    await this.channel.assertExchange(
      'flowgate.events',
      'topic',
      {
        durable: true,
      },
    );

    // Retry exchange
    await this.channel.assertExchange(
      'flowgate.retry',
      'direct',
      {
        durable: true,
      },
    );

    // Dead letter exchange
    await this.channel.assertExchange(
      'flowgate.dlx',
      'direct',
      {
        durable: true,
      },
    );

    // Main OTP queue
    await this.channel.assertQueue(
      'otp.email.queue',
      {
        durable: true,
        arguments: {
          'x-dead-letter-exchange':
            'flowgate.dlx',
          'x-dead-letter-routing-key':
            'otp.dead',
        },
      },
    );

    await this.channel.bindQueue(
      'otp.email.queue',
      'flowgate.events',
      'otp.email',
    );

    // Retry queues
    await this.createRetryQueue(
      'otp.retry.5s',
      5000,
    );

    await this.createRetryQueue(
      'otp.retry.30s',
      30000,
    );

    await this.createRetryQueue(
      'otp.retry.2m',
      120000,
    );

    // Dead letter queue
    await this.channel.assertQueue(
      'otp.dlq',
      {
        durable: true,
      },
    );

    await this.channel.bindQueue(
      'otp.dlq',
      'flowgate.dlx',
      'otp.dead',
    );

    this.channel.prefetch(10);
  }

  private async createRetryQueue(
    queueName: string,
    ttlMs: number,
  ) {
    await this.channel.assertQueue(
      queueName,
      {
        durable: true,
        arguments: {
          'x-message-ttl': ttlMs,
          'x-dead-letter-exchange':
            'flowgate.events',
          'x-dead-letter-routing-key':
            'otp.email',
        },
      },
    );

    await this.channel.bindQueue(
      queueName,
      'flowgate.retry',
      queueName,
    );
  }

  publish(
    routingKey: string,
    message: any,
    exchange = 'flowgate.events',
  ) {
    this.channel.publish(
      exchange,
      routingKey,
      Buffer.from(JSON.stringify(message)),
      {
        persistent: true,
        contentType: 'application/json',
      },
    );
  }

  ack(message: ConsumeMessage) {
    this.channel.ack(message);
  }

  nack(message: ConsumeMessage, requeue = false) {
    this.channel.nack(message, false, requeue);
  }

  private getRetryQueue(
    attempt: number,
  ): string | null {
    switch (attempt) {
      case 1:
        return 'otp.retry.5s';

      case 2:
        return 'otp.retry.30s';

      case 3:
        return 'otp.retry.2m';

      default:
        return null;
    }
  }

  async retry(event: OtpEmailEvent) {
    const currentAttempt = event.attempt ?? 1;
    const retryQueue =
      this.getRetryQueue(currentAttempt);
    const nextAttempt = currentAttempt + 1;

    if (!retryQueue) {
      this.channel.publish(
        'flowgate.dlx',
        'otp.dead',
        Buffer.from(
          JSON.stringify({
            ...event,
            attempt: nextAttempt,
          }),
        ),
        {
          persistent: true,
          contentType: 'application/json',
        },
      );

      return;
    }

    this.channel.publish(
      'flowgate.retry',
      retryQueue,
      Buffer.from(
        JSON.stringify({
          ...event,
          attempt: nextAttempt,
        }),
      ),
      {
        persistent: true,
        contentType: 'application/json',
      },
    );
  }

  async consume(
    handler: (message: ConsumeMessage) => Promise<void>,
  ) {
    await this.channel.consume(
      'otp.email.queue',
      async (message) => {
        if (!message) {
          return;
        }

        await handler(message);
      },
    );
  }

  async onModuleDestroy() {
    await this.channel?.close();
    await this.connection?.close();
  }
}