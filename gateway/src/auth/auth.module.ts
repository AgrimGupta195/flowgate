import { Module } from '@nestjs/common';
import { AuthProxyController } from './auth.controller';
import { AuthProxyService } from './auth.service';
import { HttpClientService } from '../services/http-client.service';

@Module({
  controllers: [AuthProxyController],
  providers: [AuthProxyService, HttpClientService],
})
export class AuthProxyModule {}
