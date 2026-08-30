import { Test, TestingModule } from '@nestjs/testing';
import { UsersService } from './users.service';
import { PrismaService } from '../database/prisma.service';
import { ConflictException } from '@nestjs/common';

describe('UsersService', () => {
  let usersService: UsersService;
  let prismaService: jest.Mocked<PrismaService>;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        UsersService,
        {
          provide: PrismaService,
          useValue: {
            user: {
              findUnique: jest.fn(),
              create: jest.fn(),
              update: jest.fn(),
            },
          },
        },
      ],
    }).compile();

    usersService = module.get<UsersService>(UsersService);
    prismaService = module.get(PrismaService);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('createUser', () => {
    it('should create user successfully', async () => {
      prismaService.user.findUnique.mockResolvedValue(null);
      const createdUser = { id: '1', email: 'test@example.com', passwordHash: 'hash' };
      prismaService.user.create.mockResolvedValue(createdUser as any);

      const result = await usersService.createUser('test@example.com', 'hash');

      expect(prismaService.user.findUnique).toHaveBeenCalledWith({ where: { email: 'test@example.com' } });
      expect(prismaService.user.create).toHaveBeenCalledWith({
        data: { email: 'test@example.com', passwordHash: 'hash' },
      });
      expect(result).toEqual(createdUser);
    });

    it('should throw ConflictException if user exists', async () => {
      prismaService.user.findUnique.mockResolvedValue({ id: '1' } as any);

      await expect(usersService.createUser('test@example.com', 'hash')).rejects.toThrow(ConflictException);
    });
  });

  describe('findByEmail', () => {
    it('should return user', async () => {
      const user = { id: '1', email: 'test@example.com' };
      prismaService.user.findUnique.mockResolvedValue(user as any);

      const result = await usersService.findByEmail('test@example.com');

      expect(prismaService.user.findUnique).toHaveBeenCalledWith({ where: { email: 'test@example.com' } });
      expect(result).toEqual(user);
    });

    it('should return null for non-existent email', async () => {
      prismaService.user.findUnique.mockResolvedValue(null);

      const result = await usersService.findByEmail('notfound@example.com');

      expect(result).toBeNull();
    });
  });

  describe('findById', () => {
    it('should return user', async () => {
      const user = { id: '1', email: 'test@example.com' };
      prismaService.user.findUnique.mockResolvedValue(user as any);

      const result = await usersService.findById('1');

      expect(prismaService.user.findUnique).toHaveBeenCalledWith({ where: { id: '1' } });
      expect(result).toEqual(user);
    });
  });

  describe('verifyEmail', () => {
    it('should update emailVerified to true', async () => {
      const updatedUser = { id: '1', email: 'test@example.com', emailVerified: true };
      prismaService.user.update.mockResolvedValue(updatedUser as any);

      const result = await usersService.verifyEmail('test@example.com');

      expect(prismaService.user.update).toHaveBeenCalledWith({
        where: { email: 'test@example.com' },
        data: { emailVerified: true },
      });
      expect(result).toEqual(updatedUser);
    });
  });
});
