import { Test, TestingModule } from '@nestjs/testing';
import { JwtService } from '@nestjs/jwt';
import { UnauthorizedException } from '@nestjs/common';
import { AuthService } from '../src/auth/auth.service';
import { UsersService } from '../src/users/users.service';
import { LoggerService } from '../src/common/services/logger.service';

describe('AuthService', () => {
  let service: AuthService;
  let usersService: UsersService;
  let jwtService: JwtService;

  const mockUser = {
    id: 1,
    email: 'test@example.com',
    password: 'hashedPassword',
    name: 'Test User',
    validatePassword: jest.fn(),
  };

  const mockUsersService = {
    findByEmail: jest.fn(),
    findById: jest.fn(),
    create: jest.fn(),
  };

  const mockJwtService = {
    sign: jest.fn().mockReturnValue('jwt-token'),
  };

  const mockLoggerService = {
    log: jest.fn(),
    error: jest.fn(),
    warn: jest.fn(),
    debug: jest.fn(),
    audit: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AuthService,
        { provide: UsersService, useValue: mockUsersService },
        { provide: JwtService, useValue: mockJwtService },
        { provide: LoggerService, useValue: mockLoggerService },
      ],
    }).compile();

    service = module.get<AuthService>(AuthService);
    usersService = module.get<UsersService>(UsersService);
    jwtService = module.get<JwtService>(JwtService);

    jest.clearAllMocks();
  });

  describe('login', () => {
    it('should return access token and user on successful login', async () => {
      mockUsersService.findByEmail.mockResolvedValue(mockUser);
      mockUser.validatePassword.mockResolvedValue(true);

      const result = await service.login({
        email: 'test@example.com',
        password: 'password123',
      });

      expect(result).toEqual({
        accessToken: 'jwt-token',
        user: {
          id: 1,
          email: 'test@example.com',
          name: 'Test User',
        },
      });
      expect(mockUsersService.findByEmail).toHaveBeenCalledWith('test@example.com');
      expect(mockJwtService.sign).toHaveBeenCalledWith({
        sub: 1,
        email: 'test@example.com',
      });
      expect(mockLoggerService.audit).toHaveBeenCalledWith(
        'LOGIN_SUCCESS',
        'User',
        1,
        1,
        { email: 'test@example.com' },
      );
    });

    it('should throw UnauthorizedException when user not found', async () => {
      mockUsersService.findByEmail.mockResolvedValue(null);

      await expect(
        service.login({ email: 'notfound@example.com', password: 'password' }),
      ).rejects.toThrow(UnauthorizedException);

      expect(mockLoggerService.audit).toHaveBeenCalledWith(
        'LOGIN_FAILED',
        'User',
        'notfound@example.com',
        undefined,
        { reason: 'User not found' },
      );
    });

    it('should throw UnauthorizedException when password is invalid', async () => {
      mockUsersService.findByEmail.mockResolvedValue(mockUser);
      mockUser.validatePassword.mockResolvedValue(false);

      await expect(
        service.login({ email: 'test@example.com', password: 'wrongpassword' }),
      ).rejects.toThrow(UnauthorizedException);

      expect(mockLoggerService.audit).toHaveBeenCalledWith(
        'LOGIN_FAILED',
        'User',
        1,
        undefined,
        { reason: 'Invalid password' },
      );
    });
  });

  describe('validateUser', () => {
    it('should return user when valid payload', async () => {
      mockUsersService.findById.mockResolvedValue(mockUser);

      const result = await service.validateUser({ sub: 1, email: 'test@example.com' });

      expect(result).toEqual(mockUser);
      expect(mockUsersService.findById).toHaveBeenCalledWith(1);
    });

    it('should throw UnauthorizedException when user not found', async () => {
      mockUsersService.findById.mockResolvedValue(null);

      await expect(
        service.validateUser({ sub: 999, email: 'notfound@example.com' }),
      ).rejects.toThrow(UnauthorizedException);
    });
  });

  describe('register', () => {
    const newUser = {
      id: 2,
      email: 'new@example.com',
      name: 'New User',
    };

    it('should return access token and user on successful registration', async () => {
      mockUsersService.create.mockResolvedValue(newUser);

      const result = await service.register({
        email: 'new@example.com',
        password: 'password123',
        name: 'New User',
      });

      expect(result).toEqual({
        accessToken: 'jwt-token',
        user: {
          id: 2,
          email: 'new@example.com',
          name: 'New User',
        },
      });
      expect(mockUsersService.create).toHaveBeenCalledWith({
        email: 'new@example.com',
        password: 'password123',
        name: 'New User',
      });
      expect(mockJwtService.sign).toHaveBeenCalledWith({
        sub: 2,
        email: 'new@example.com',
      });
    });

    it('should call usersService.create with correct parameters', async () => {
      mockUsersService.create.mockResolvedValue(newUser);

      await service.register({
        email: 'new@example.com',
        password: 'securepass',
        name: 'New User',
      });

      expect(mockUsersService.create).toHaveBeenCalledWith({
        email: 'new@example.com',
        password: 'securepass',
        name: 'New User',
      });
    });

    it('should audit successful registration', async () => {
      mockUsersService.create.mockResolvedValue(newUser);

      await service.register({
        email: 'new@example.com',
        password: 'password123',
        name: 'New User',
      });

      expect(mockLoggerService.audit).toHaveBeenCalledWith(
        'REGISTER_SUCCESS',
        'User',
        2,
        2,
        { email: 'new@example.com' },
      );
    });
  });
});
