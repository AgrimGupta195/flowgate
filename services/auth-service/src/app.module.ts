import { Module } from '@nestjs/common';

import { AuthModule } from './auth/auth.module';
import { DatabaseModule } from './database/database.module';
import { RedisModule } from './redis/redis.module';
import { OtpModule } from './otp/otp.module';
import { TokensModule } from './tokens/tokens.module';

@Module({
  imports: [
    DatabaseModule,
    RedisModule,
    OtpModule,
    AuthModule,
    TokensModule,
  ],
})
export class AppModule {}