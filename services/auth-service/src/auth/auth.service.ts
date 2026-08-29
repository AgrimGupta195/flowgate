import {
  BadRequestException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import * as argon2 from 'argon2';

import { UsersService } from '../users/users.service';
import { OtpService } from '../otp/otp.service';

import { SignupDto } from './dto/signup.dto';
import { TokensService } from '../tokens/tokens.service';

import { LoginDto } from './dto/login.dto';
@Injectable()
export class AuthService {
  constructor(
    private readonly usersService: UsersService,
    private readonly otpService: OtpService,
    private readonly tokensService: TokensService,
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

  async verifyEmail(
    email: string,
    otp: string,
  ) {
    const valid =
      await this.otpService.verifyOtp(
        email,
        otp,
      );

    if (!valid) {
      throw new BadRequestException(
        'Invalid or expired OTP',
      );
    }

    const user =
      await this.usersService.verifyEmail(
        email,
      );

    return {
      id: user.id,
      email: user.email,
      emailVerified: user.emailVerified,
    };
  }
  async login(loginDto: LoginDto) {
  const email =
    loginDto.email
      .toLowerCase()
      .trim();

  const user =
    await this.usersService.findByEmail(
      email,
    );

  if (!user) {
    throw new UnauthorizedException(
      'Invalid credentials',
    );
  }

  if (!user.emailVerified) {
    throw new UnauthorizedException(
      'Please verify your email first',
    );
  }

  const passwordValid =
    await argon2.verify(
      user.passwordHash,
      loginDto.password,
    );

  if (!passwordValid) {
    throw new UnauthorizedException(
      'Invalid credentials',
    );
  }

  return this.tokensService.generateTokenPair(
  user.id,
  user.email,
);
}
async refresh(
  refreshToken: string,
) {
  let payload: {
    sub: string;
    type: string;
  };

  try {
    payload =
      await this.tokensService.verifyRefreshToken(
        refreshToken,
      );
  } catch {
    throw new UnauthorizedException(
      'Invalid refresh token',
    );
  }

  if (payload.type !== 'refresh') {
    throw new UnauthorizedException(
      'Invalid refresh token',
    );
  }

  const user =
    await this.usersService.findById(
      payload.sub,
    );

  if (!user) {
    throw new UnauthorizedException(
      'Invalid refresh token',
    );
  }

  const storedToken =
    await this.tokensService.findValidRefreshToken(
      user.id,
      refreshToken,
    );

  if (!storedToken) {
    throw new UnauthorizedException(
      'Invalid refresh token',
    );
  }

  return this.tokensService.rotateRefreshToken(
    storedToken.id,
    user.id,
    user.email,
    refreshToken,
  );
}

}