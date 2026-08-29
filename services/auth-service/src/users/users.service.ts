import {
  ConflictException,
  Injectable,
} from '@nestjs/common';

import { PrismaService } from '../database/prisma.service';

@Injectable()
export class UsersService {
  constructor(
    private readonly prisma: PrismaService,
  ) {}

  async findByEmail(email: string) {
    return this.prisma.user.findUnique({
      where: { email },
    });
  }

  async verifyEmail(email: string) {
  return this.prisma.user.update({
    where: {
      email: email.toLowerCase().trim(),
    },
    data: {
      emailVerified: true,
    },
  });
}
  async createUser(
    email: string,
    passwordHash: string,
  ) {
    const existingUser = await this.findByEmail(email);

    if (existingUser) {
      throw new ConflictException(
        'User already exists',
      );
    }

    return this.prisma.user.create({
      data: {
        email,
        passwordHash,
      },
    });
  }
  async findById(id: string) {
  return this.prisma.user.findUnique({
    where: {
      id,
    },
  });
}
}