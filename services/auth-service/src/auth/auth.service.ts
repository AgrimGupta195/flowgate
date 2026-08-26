import { Injectable } from '@nestjs/common';
import * as argon2 from 'argon2';

import { UsersService } from '../users/users.service';
import { OtpService } from '../otp/otp.service';

import { SignupDto } from './dto/signup.dto';

@Injectable()
export class AuthService {
  constructor(
    private readonly usersService: UsersService,
    private readonly otpService: OtpService,
  ) {}

  async signup(
    signupDto: SignupDto,
  ) {
    const email =
      signupDto.email
        .toLowerCase()
        .trim();

    const passwordHash =
      await argon2.hash(
        signupDto.password,
      );

    const user =
      await this.usersService.createUser(
        email,
        passwordHash,
      );

    await this.otpService.generateAndSendOtp(
      email,
    );

    return {
      id: user.id,
      email: user.email,
      emailVerified: user.emailVerified,
      message:
        'Account created. Verification OTP sent.',
    };
  }
}