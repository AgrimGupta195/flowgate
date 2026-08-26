import {
  Injectable,
  HttpException,
  HttpStatus,
} from '@nestjs/common';

import { randomInt, randomUUID } from 'crypto';
import * as argon2 from 'argon2';

import { RedisService } from '../redis/redis.service';
import { RabbitMQService } from '../messaging/rabbitmq.service';

@Injectable()
export class OtpService {
  private readonly OTP_TTL = 5 * 60;
  private readonly MAX_ATTEMPTS = 5;
  private readonly RESEND_COOLDOWN = 60;

  constructor(
    private readonly redis: RedisService,
    private readonly rabbitmq: RabbitMQService,
  ) {}

  async generateAndSendOtp(email: string) {
    const normalizedEmail =
      email.toLowerCase().trim();

    const cooldownKey =
      `otp:cooldown:${normalizedEmail}`;

    const existingCooldown =
      await this.redis.get(cooldownKey);

    if (existingCooldown) {
      throw new HttpException(
        'Please wait before requesting another OTP',
        HttpStatus.TOO_MANY_REQUESTS,
      );
    }

    const otp = randomInt(
      100000,
      1000000,
    ).toString();

    const otpHash =
      await argon2.hash(otp);

    const otpKey =
      `otp:${normalizedEmail}`;

    await this.redis.set(
      otpKey,
      JSON.stringify({
        hash: otpHash,
        attempts: 0,
      }),
      this.OTP_TTL,
    );

    await this.redis.set(
      cooldownKey,
      '1',
      this.RESEND_COOLDOWN,
    );

    await this.rabbitmq.publish(
      'otp.email',
      {
        event: 'OTP_EMAIL_REQUESTED',
        version: 1,
        messageId: randomUUID(),
        attempt: 1,
        email: normalizedEmail,
        otp,
        expiresIn: this.OTP_TTL,
      },
    );

    return {
      expiresIn: this.OTP_TTL,
    };
  }

  async verifyOtp(
    email: string,
    otp: string,
  ) {
    const normalizedEmail =
      email.toLowerCase().trim();

    const otpKey =
      `otp:${normalizedEmail}`;

    const stored =
      await this.redis.get(otpKey);

    if (!stored) {
      return false;
    }

    const data = JSON.parse(stored);

    if (
      data.attempts >=
      this.MAX_ATTEMPTS
    ) {
      await this.redis.delete(otpKey);
      return false;
    }

    const valid =
      await argon2.verify(
        data.hash,
        otp,
      );

    if (!valid) {
      data.attempts += 1;

      await this.redis.set(
        otpKey,
        JSON.stringify(data),
        this.OTP_TTL,
      );

      return false;
    }

    await this.redis.delete(otpKey);

    return true;
  }
}