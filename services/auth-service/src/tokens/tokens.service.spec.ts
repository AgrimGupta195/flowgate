import { Test, TestingModule } from '@nestjs/testing';
import { TokensService } from './tokens.service';
import { JwtService } from '@nestjs/jwt';
import { PrismaService } from '../database/prisma.service';
import * as argon2 from 'argon2';

jest.mock('argon2');

describe('TokensService', () => {
  let tokensService: TokensService;
  let jwtService: jest.Mocked<JwtService>;
  let prismaService: any;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        TokensService,
        {
          provide: JwtService,
          useValue: {
            signAsync: jest.fn(),
            verifyAsync: jest.fn(),
          },
        },
        {
          provide: PrismaService,
          useValue: {
            refreshToken: {
              create: jest.fn(),
              findMany: jest.fn(),
              update: jest.fn(),
            },
          },
        },
      ],
    }).compile();

    tokensService = module.get<TokensService>(TokensService);
    jwtService = module.get(JwtService);
    prismaService = module.get(PrismaService);

    process.env.JWT_ACCESS_SECRET = 'test-access-secret';
    process.env.JWT_REFRESH_SECRET = 'test-refresh-secret';
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('generateAccessToken', () => {
    it('should return signed JWT with correct payload', async () => {
      jwtService.signAsync.mockResolvedValue('access_token');

      const result = await tokensService.generateAccessToken('1', 'test@example.com');

      expect(jwtService.signAsync).toHaveBeenCalledWith(
        { sub: '1', email: 'test@example.com', type: 'access' },
        expect.objectContaining({ secret: 'test-access-secret' }),
      );
      expect(result).toBe('access_token');
    });
  });

  describe('generateRefreshToken', () => {
    it('should return signed JWT with refresh type', async () => {
      jwtService.signAsync.mockResolvedValue('refresh_token');

      const result = await tokensService.generateRefreshToken('1');

      expect(jwtService.signAsync).toHaveBeenCalledWith(
        { sub: '1', type: 'refresh' },
        expect.objectContaining({ secret: 'test-refresh-secret' }),
      );
      expect(result).toBe('refresh_token');
    });
  });

  describe('generateTokenPair', () => {
    it('should return both tokens and store refresh token', async () => {
      jwtService.signAsync
        .mockResolvedValueOnce('access_token')
        .mockResolvedValueOnce('refresh_token');
      (argon2.hash as jest.Mock).mockResolvedValue('hashed_refresh');
      prismaService.refreshToken.create.mockResolvedValue({});

      const result = await tokensService.generateTokenPair('1', 'test@example.com');

      expect(result).toEqual({
        accessToken: 'access_token',
        refreshToken: 'refresh_token',
      });
      expect(argon2.hash).toHaveBeenCalledWith('refresh_token');
      expect(prismaService.refreshToken.create).toHaveBeenCalledWith({
        data: {
          userId: '1',
          tokenHash: 'hashed_refresh',
          expiresAt: expect.any(Date),
        },
      });
    });
  });

  describe('findValidRefreshToken', () => {
    it('should return token when hash matches', async () => {
      const storedTokens = [
        { id: 't1', tokenHash: 'hash1' },
        { id: 't2', tokenHash: 'hash2' },
      ];
      prismaService.refreshToken.findMany.mockResolvedValue(storedTokens);

      (argon2.verify as jest.Mock)
        .mockResolvedValueOnce(false)
        .mockResolvedValueOnce(true);

      const result = await tokensService.findValidRefreshToken('1', 'my_refresh_token');

      expect(prismaService.refreshToken.findMany).toHaveBeenCalledWith({
        where: {
          userId: '1',
          revokedAt: null,
          expiresAt: { gt: expect.any(Date) },
        },
      });
      expect(argon2.verify).toHaveBeenCalledWith('hash1', 'my_refresh_token');
      expect(argon2.verify).toHaveBeenCalledWith('hash2', 'my_refresh_token');
      expect(result).toEqual(storedTokens[1]);
    });

    it('should return null when no tokens match', async () => {
      prismaService.refreshToken.findMany.mockResolvedValue([
        { id: 't1', tokenHash: 'hash1' },
      ]);
      (argon2.verify as jest.Mock).mockResolvedValue(false);

      const result = await tokensService.findValidRefreshToken('1', 'my_token');

      expect(result).toBeNull();
    });
  });

  describe('rotateRefreshToken', () => {
    it('should revoke old token and generate new pair', async () => {
      prismaService.refreshToken.update.mockResolvedValue({});
      jwtService.signAsync
        .mockResolvedValueOnce('new_access')
        .mockResolvedValueOnce('new_refresh');
      (argon2.hash as jest.Mock).mockResolvedValue('hashed');
      prismaService.refreshToken.create.mockResolvedValue({});

      const result = await tokensService.rotateRefreshToken(
        'token1', '1', 'test@example.com', 'old_refresh',
      );

      expect(prismaService.refreshToken.update).toHaveBeenCalledWith({
        where: { id: 'token1' },
        data: { revokedAt: expect.any(Date) },
      });
      expect(result).toEqual({
        accessToken: 'new_access',
        refreshToken: 'new_refresh',
      });
    });
  });

  describe('verifyRefreshToken', () => {
    it('should verify JWT with refresh secret', async () => {
      const decoded = { sub: '1', type: 'refresh' };
      jwtService.verifyAsync.mockResolvedValue(decoded);

      const result = await tokensService.verifyRefreshToken('refresh_token');

      expect(jwtService.verifyAsync).toHaveBeenCalledWith(
        'refresh_token',
        { secret: 'test-refresh-secret' },
      );
      expect(result).toEqual(decoded);
    });
  });
});
