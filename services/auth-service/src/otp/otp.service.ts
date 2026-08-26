import { Injectable, OnModuleDestroy } from '@nestjs/common';
import { randomInt, randomUUID } from 'crypto';
import * as argon2 from 'argon2';
import { Channel, ChannelModel, connect } from 'amqplib';

import { RedisService } from '../redis/redis.service';

@Injectable()
export class OtpService implements OnModuleDestroy {
  private readonly otpTtl = 5 * 60;
  private readonly resendCooldown = 60;
  private connection: ChannelModel;
  private channel: Channel;

  constructor(private readonly redis: RedisService) {}

  async generateAndSendOtp(email: string) {
    const normalizedEmail = email.toLowerCase().trim();
    const cooldownKey = `otp:cooldown:${normalizedEmail}`;

    if (await this.redis.get(cooldownKey)) {
      return;
    }

    const otp = randomInt(100000, 1000000).toString();
    const otpHash = await argon2.hash(otp);

    await this.redis.set(
      `otp:${normalizedEmail}`,
      JSON.stringify({ hash: otpHash, attempts: 0 }),
      this.otpTtl,
    );
    await this.redis.set(cooldownKey, '1', this.resendCooldown);

    await this.ensureChannel();
    this.channel.publish(
      'flowgate.events',
      'otp.email',
      Buffer.from(
        JSON.stringify({
          event: 'OTP_EMAIL_REQUESTED',
          version: 1,
          messageId: randomUUID(),
          attempt: 1,
          email: normalizedEmail,
          otp,
          expiresIn: this.otpTtl,
        }),
      ),
      { persistent: true, contentType: 'application/json' },
    );

    return { expiresIn: this.otpTtl };
  }

  private async ensureChannel() {
    if (this.channel) {
      return;
    }

    this.connection = await connect(
      process.env.RABBITMQ_URL ??
        'amqp://flowgate:flowgate123@localhost:5672',
    );
    this.channel = await this.connection.createChannel();
    await this.channel.assertExchange('flowgate.events', 'topic', {
      durable: true,
    });
  }

  async onModuleDestroy() {
    await this.channel?.close();
    await this.connection?.close();
  }
}