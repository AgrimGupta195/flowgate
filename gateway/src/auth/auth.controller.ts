import { Body, Controller, Headers, Post } from '@nestjs/common';
import { AuthProxyService } from './auth.service';

@Controller('api/v1/auth')
export class AuthProxyController {
  constructor(private readonly authService: AuthProxyService) {}

  @Post('signup')
  signup(
    @Body() body: any,
    @Headers('x-request-id') requestId: string,
  ) {
    return this.authService.signup(body, requestId);
  }

  @Post('login')
  login(
    @Body() body: any,
    @Headers('x-request-id') requestId: string,
  ) {
    return this.authService.login(body, requestId);
  }

  @Post('verify-email')
  verifyEmail(
    @Body() body: any,
    @Headers('x-request-id') requestId: string,
  ) {
    return this.authService.verifyEmail(body, requestId);
  }

  @Post('refresh')
  refresh(
    @Body() body: any,
    @Headers('x-request-id') requestId: string,
  ) {
    return this.authService.refresh(body, requestId);
  }
}
