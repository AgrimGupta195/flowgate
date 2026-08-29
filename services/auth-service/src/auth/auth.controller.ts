import {
  Body,
  Controller,
  Post,
} from '@nestjs/common';

import { AuthService } from './auth.service';
import { SignupDto } from './dto/signup.dto';
import { VerifyEmailDto } from './dto/verify-email.dto';
import { LoginDto } from './dto/login.dto';
import { RefreshTokenDto } from './dto/refresh-token.dto';
@Controller('api/v1/auth')
export class AuthController {
  constructor(
    private readonly authService: AuthService,
  ) {}

  @Post('signup')
  signup(@Body() signupDto: SignupDto) {
    return this.authService.signup(signupDto);
  }

  @Post('login')
login(
  @Body() dto: LoginDto,
) {
  return this.authService.login(dto);
}
  @Post('verify-email')
verifyEmail(
  @Body() dto: VerifyEmailDto,
) {
  return this.authService.verifyEmail(
    dto.email,
    dto.otp,
  );
}
@Post('refresh')
refresh(
  @Body() dto: RefreshTokenDto,
) {
  return this.authService.refresh(
    dto.refreshToken,
  );
}
}



