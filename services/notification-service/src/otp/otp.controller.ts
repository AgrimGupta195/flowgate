import {
  Body,
  Controller,
  HttpCode,
  HttpStatus,
  Post,
} from '@nestjs/common';
import { OtpService } from './otp.service';

export class SendOtpDto {
  email: string;
}

export class VerifyOtpDto {
  email: string;
  otp: string;
}

@Controller('otp')
export class OtpController {
  constructor(private readonly otpService: OtpService) {}

  @Post('send')
  @HttpCode(HttpStatus.OK)
  async sendOtp(@Body() dto: SendOtpDto) {
    return this.otpService.generateAndSendOtp(dto.email);
  }

  @Post('verify')
  @HttpCode(HttpStatus.OK)
  async verifyOtp(@Body() dto: VerifyOtpDto) {
    const valid = await this.otpService.verifyOtp(dto.email, dto.otp);
    return { valid };
  }
}
