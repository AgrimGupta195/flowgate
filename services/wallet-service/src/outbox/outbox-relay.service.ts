import { Injectable, Logger, OnModuleDestroy, OnModuleInit } from '@nestjs/common';
import { PrismaService } from '../database/prisma.service';
import { RabbitMQService } from '../messaging/rabbitmq.service';

@Injectable()
export class OutboxRelayService implements OnModuleInit, OnModuleDestroy {
  private readonly logger = new Logger(OutboxRelayService.name);
  private timer: NodeJS.Timeout | null = null;
  private isProcessing = false;

  constructor(
    private readonly prisma: PrismaService,
    private readonly rabbitmq: RabbitMQService,
  ) {}

  onModuleInit() {
    this.logger.log('Starting Outbox Relay Poller (interval: 1000ms)...');
    this.timer = setInterval(() => this.processOutboxBatch(), 1000);
  }

  onModuleDestroy() {
    if (this.timer) {
      clearInterval(this.timer);
    }
  }

  async processOutboxBatch() {
    if (this.isProcessing) return;
    this.isProcessing = true;

    try {
      // 1. Fetch pending outbox events (limit batch size to prevent memory spikes)
      const pendingEvents = await this.prisma.outboxEvent.findMany({
        where: { status: 'PENDING' },
        take: 50,
        orderBy: { createdAt: 'asc' },
      });

      if (pendingEvents.length === 0) {
        this.isProcessing = false;
        return;
      }

      for (const event of pendingEvents) {
        try {
          // 2. Publish reliably to RabbitMQ topic exchange with traceId in headers
          const published = await this.rabbitmq.publish(
            event.eventType,
            event.payload,
            {
              headers: {
                'x-trace-id': event.traceId,
                'x-event-id': event.id,
              },
            },
          );

          if (published) {
            // 3. Mark event as PUBLISHED
            await this.prisma.outboxEvent.update({
              where: { id: event.id },
              data: {
                status: 'PUBLISHED',
                publishedAt: new Date(),
              },
            });
            this.logger.log(`Outbox event ${event.id} [${event.eventType}] published successfully`);
          }
        } catch (error) {
          this.logger.error(`Failed to publish outbox event ${event.id}:`, error);
          await this.prisma.outboxEvent.update({
            where: { id: event.id },
            data: {
              retryCount: { increment: 1 },
              status: event.retryCount >= 5 ? 'FAILED' : 'PENDING',
            },
          });
        }
      }
    } catch (err) {
      this.logger.error('Error in outbox relay execution loop:', err);
    } finally {
      this.isProcessing = false;
    }
  }
}
