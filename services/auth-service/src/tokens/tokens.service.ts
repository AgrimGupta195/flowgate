import { Injectable } from '@nestjs/common';
import { JwtService, type JwtSignOptions } from '@nestjs/jwt';
import { PrismaService } from 'src/database/prisma.service';
import * as argon2 from 'argon2';
@Injectable()
export class TokensService {
  constructor(
    private readonly jwtService: JwtService,
    private readonly prisma: PrismaService,
  ) {}

  async generateAccessToken(
    userId: string,
    email: string,
  ) {
    return this.jwtService.signAsync(
      {
        sub: userId,
        email,
        type: 'access',
      },
      {
        secret: process.env.JWT_ACCESS_SECRET,
        expiresIn:
          (process.env.JWT_ACCESS_EXPIRES_IN ?? '15m') as JwtSignOptions['expiresIn'],
      },
    );
  }

  async generateRefreshToken(
    userId: string,
  ) {
    return this.jwtService.signAsync(
      {
        sub: userId,
        type: 'refresh',
      },
      {
        secret: process.env.JWT_REFRESH_SECRET,
        expiresIn:
          (process.env.JWT_REFRESH_EXPIRES_IN ?? '7d') as JwtSignOptions['expiresIn'],
      },
    );
  }
  async storeRefreshToken(
  userId: string,
  refreshToken: string,
  expiresAt: Date,
) {
  const tokenHash =
    await argon2.hash(refreshToken);

  return this.prisma.refreshToken.create({
    data: {
      userId,
      tokenHash,
      expiresAt,
    },
  });
}

async generateTokenPair(
  userId: string,
  email: string,
) {
  const accessToken =
    await this.generateAccessToken(
      userId,
      email,
    );

  const refreshToken =
    await this.generateRefreshToken(
      userId,
    );

  const expiresAt =
    this.getRefreshTokenExpiry();

  await this.storeRefreshToken(
    userId,
    refreshToken,
    expiresAt,
  );

  return {
    accessToken,
    refreshToken,
  };
}

private getRefreshTokenExpiry() {
  const days = 7;

  const expiresAt = new Date();

  expiresAt.setDate(
    expiresAt.getDate() + days,
  );

  return expiresAt;
}
async findValidRefreshToken(
  userId: string,
  refreshToken: string,
) {
  const tokens =
    await this.prisma.refreshToken.findMany({
      where: {
        userId,
        revokedAt: null,
        expiresAt: {
          gt: new Date(),
        },
      },
    });

  for (const token of tokens) {
    const valid =
      await argon2.verify(
        token.tokenHash,
        refreshToken,
      );

    if (valid) {
      return token;
    }
  }

  return null;
}

async rotateRefreshToken(
  tokenId: string,
  userId: string,
  email: string,
  refreshToken: string,
) {
  await this.prisma.refreshToken.update({
    where: {
      id: tokenId,
    },
    data: {
      revokedAt: new Date(),
    },
  });

  return this.generateTokenPair(
    userId,
    email,
  );
}
async verifyRefreshToken(
  refreshToken: string,
) {
  return this.jwtService.verifyAsync(
    refreshToken,
    {
      secret:
        process.env.JWT_REFRESH_SECRET,
    },
  );
}
}