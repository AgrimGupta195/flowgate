import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { RabbitMQModule } from './messaging/rabbitmq.module';
import { OtpConsumer } from './consumers/otp.consumer';
import { EmailService } from './email/email.service';
import { RedisModule } from './redis/redis.module';
import { OtpModule } from './otp/otp.module';
import { OrderConsumer } from './consumers/order.consumer';

@Module({
  imports: [RedisModule, RabbitMQModule, OtpModule],
  controllers: [AppController],
  providers: [AppService, OtpConsumer, EmailService, OrderConsumer],
})
export class AppModule {}
