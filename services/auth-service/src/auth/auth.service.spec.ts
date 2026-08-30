import { Test, TestingModule } from '@nestjs/testing';
import { AuthService } from './auth.service';
import { UsersService } from '../users/users.service';
import { OtpService } from '../otp/otp.service';
import { TokensService } from '../tokens/tokens.service';
import { UnauthorizedException, BadRequestException } from '@nestjs/common';
import * as argon2 from 'argon2';

jest.mock('argon2');

describe('AuthService', () => {
  let authService: AuthService;
  let usersService: jest.Mocked<UsersService>;
  let otpService: jest.Mocked<OtpService>;
  let tokensService: jest.Mocked<TokensService>;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AuthService,
        {
          provide: UsersService,
          useValue: {
            createUser: jest.fn(),
            findByEmail: jest.fn(),
            verifyEmail: jest.fn(),
            findById: jest.fn(),
          },
        },
        {
          provide: OtpService,
          useValue: {
            generateAndSendOtp: jest.fn(),
            verifyOtp: jest.fn(),
          },
        },
        {
          provide: TokensService,
          useValue: {
            generateTokenPair: jest.fn(),
            rotateRefreshToken: jest.fn(),
            verifyRefreshToken: jest.fn(),
            findValidRefreshToken: jest.fn(),
          },
        },
      ],
    }).compile();

    authService = module.get<AuthService>(AuthService);
    usersService = module.get(UsersService);
    otpService = module.get(OtpService);
    tokensService = module.get(TokensService);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('signup', () => {
    it('should hash password, create user, send OTP, return user info', async () => {
      const signupDto = { email: 'Test@example.com', password: 'password123' };
      const createdUser = { id: '1', email: 'test@example.com', emailVerified: false };
      
      (argon2.hash as jest.Mock).mockResolvedValue('hashed_password');
      usersService.createUser.mockResolvedValue(createdUser as any);
      otpService.generateAndSendOtp.mockResolvedValue(undefined);

      const result = await authService.signup(signupDto);

      expect(argon2.hash).toHaveBeenCalledWith('password123');
      expect(usersService.createUser).toHaveBeenCalledWith('test@example.com', 'hashed_password');
      expect(otpService.generateAndSendOtp).toHaveBeenCalledWith('test@example.com');
      expect(result).toEqual({
        id: '1',
        email: 'test@example.com',
        emailVerified: false,
        message: 'Account created. Verification OTP sent.',
      });
    });

    it('should normalize email to lowercase', async () => {
      const signupDto = { email: 'MIXEDcase@Example.com', password: 'pwd' };
      const createdUser = { id: '1', email: 'mixedcase@example.com', emailVerified: false };
      
      (argon2.hash as jest.Mock).mockResolvedValue('hashed');
      usersService.createUser.mockResolvedValue(createdUser as any);
      
      await authService.signup(signupDto);
      
      expect(usersService.createUser).toHaveBeenCalledWith('mixedcase@example.com', 'hashed');
    });
  });

  describe('login', () => {
    const loginDto = { email: 'Test@example.com', password: 'password123' };
    const user = { id: '1', email: 'test@example.com', passwordHash: 'hash', emailVerified: true };
    const tokens = { accessToken: 'access', refreshToken: 'refresh' };

    it('should return tokens for valid credentials', async () => {
      usersService.findByEmail.mockResolvedValue(user as any);
      (argon2.verify as jest.Mock).mockResolvedValue(true);
      tokensService.generateTokenPair.mockResolvedValue(tokens);

      const result = await authService.login(loginDto);

      expect(usersService.findByEmail).toHaveBeenCalledWith('test@example.com');
      expect(argon2.verify).toHaveBeenCalledWith('hash', 'password123');
      expect(tokensService.generateTokenPair).toHaveBeenCalledWith('1', 'test@example.com');
      expect(result).toEqual(tokens);
    });

    it('should throw UnauthorizedException for non-existent user', async () => {
      usersService.findByEmail.mockResolvedValue(null);

      await expect(authService.login(loginDto)).rejects.toThrow(UnauthorizedException);
    });

    it('should throw UnauthorizedException for unverified email', async () => {
      usersService.findByEmail.mockResolvedValue({ ...user, emailVerified: false } as any);

      await expect(authService.login(loginDto)).rejects.toThrow(UnauthorizedException);
    });

    it('should throw UnauthorizedException for wrong password', async () => {
      usersService.findByEmail.mockResolvedValue(user as any);
      (argon2.verify as jest.Mock).mockResolvedValue(false);

      await expect(authService.login(loginDto)).rejects.toThrow(UnauthorizedException);
    });
  });

  describe('verifyEmail', () => {
    const user = { id: '1', email: 'test@example.com', emailVerified: true };

    it('should verify and return updated user info', async () => {
      otpService.verifyOtp.mockResolvedValue(true);
      usersService.verifyEmail.mockResolvedValue(user as any);

      const result = await authService.verifyEmail('test@example.com', '123456');

      expect(otpService.verifyOtp).toHaveBeenCalledWith('test@example.com', '123456');
      expect(usersService.verifyEmail).toHaveBeenCalledWith('test@example.com');
      expect(result).toEqual({
        id: '1',
        email: 'test@example.com',
        emailVerified: true,
      });
    });

    it('should throw BadRequestException for invalid OTP', async () => {
      otpService.verifyOtp.mockResolvedValue(false);

      await expect(authService.verifyEmail('test@example.com', 'wrong')).rejects.toThrow(BadRequestException);
      expect(usersService.verifyEmail).not.toHaveBeenCalled();
    });
  });

  describe('refresh', () => {
    const oldToken = 'old_refresh_token';
    const decoded = { sub: '1', email: 'test@example.com', type: 'refresh' };
    const user = { id: '1', email: 'test@example.com' };
    const validStoredToken = { id: 'token1' };
    const newTokens = { accessToken: 'new_access', refreshToken: 'new_refresh' };

    it('should rotate tokens for valid refresh token', async () => {
      tokensService.verifyRefreshToken.mockResolvedValue(decoded as any);
      usersService.findById.mockResolvedValue(user as any);
      tokensService.findValidRefreshToken.mockResolvedValue(validStoredToken as any);
      tokensService.rotateRefreshToken.mockResolvedValue(newTokens);

      const result = await authService.refresh(oldToken);

      expect(tokensService.verifyRefreshToken).toHaveBeenCalledWith(oldToken);
      expect(usersService.findById).toHaveBeenCalledWith('1');
      expect(tokensService.findValidRefreshToken).toHaveBeenCalledWith('1', oldToken);
      expect(tokensService.rotateRefreshToken).toHaveBeenCalledWith('token1', '1', 'test@example.com', oldToken);
      expect(result).toEqual(newTokens);
    });

    it('should throw UnauthorizedException for invalid JWT', async () => {
      tokensService.verifyRefreshToken.mockRejectedValue(new Error('invalid token'));

      await expect(authService.refresh(oldToken)).rejects.toThrow(UnauthorizedException);
    });
  });
});
