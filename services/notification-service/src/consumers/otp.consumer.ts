import {
  Injectable,
  Logger,
  OnModuleInit,
} from '@nestjs/common';

import {
  RabbitMQService,
  OtpEmailEvent,
} from '../messaging/rabbitmq.service';
import { EmailService } from '../email/email.service';
import { RedisService } from '../redis/redis.service';

@Injectable()
export class OtpConsumer
  implements OnModuleInit
{
  private readonly logger = new Logger(
    OtpConsumer.name,
  );

  constructor(
    private readonly rabbitmq: RabbitMQService,
    private readonly emailService: EmailService,
    private readonly redisService: RedisService,
  ) {}

  async onModuleInit() {
    await this.rabbitmq.consume(
      async (message) => {
        const event =
          JSON.parse(
            message.content.toString(),
          ) as OtpEmailEvent;

        if (
          event.event !==
          'OTP_EMAIL_REQUESTED'
        ) {
          this.logger.warn(
            `Unsupported event: ${event.event}`,
          );
          this.rabbitmq.ack(message);
          return;
        }

        const key = `processed:otp:${event.messageId}`;
        const alreadyProcessed =
          await this.redisService.exists(key);

        if (alreadyProcessed) {
          this.logger.log(
            `Message ${event.messageId} already processed. Skipping.`,
          );
          this.rabbitmq.ack(message);
          return;
        }

        try {
          await this.emailService.sendOtpEmail(
            event.email,
            event.otp,
            event.expiresIn,
          );

          await this.redisService.set(
            key,
            '1',
            24 * 60 * 60,
          );

          this.rabbitmq.ack(message);
        } catch (error) {
          this.logger.error(
            `Message processing failed (attempt ${
              event.attempt ?? 1
            }), queuing for retry...`,
            error,
          );

          await this.rabbitmq.retry(event);
          this.rabbitmq.ack(message);
        }
      },
    );
  }
}