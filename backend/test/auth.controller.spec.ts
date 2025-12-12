import { Test, TestingModule } from '@nestjs/testing';
import { AuthController } from '../src/auth/auth.controller';
import { AuthService } from '../src/auth/auth.service';

describe('AuthController', () => {
  let controller: AuthController;
  let authService: AuthService;

  const mockAuthService = {
    login: jest.fn(),
    register: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [AuthController],
      providers: [{ provide: AuthService, useValue: mockAuthService }],
    }).compile();

    controller = module.get<AuthController>(AuthController);
    authService = module.get<AuthService>(AuthService);

    jest.clearAllMocks();
  });

  describe('login', () => {
    it('should return login response', async () => {
      const loginDto = { email: 'test@example.com', password: 'password123' };
      const expectedResponse = {
        accessToken: 'jwt-token',
        user: { id: 1, email: 'test@example.com', name: 'Test User' },
      };

      mockAuthService.login.mockResolvedValue(expectedResponse);

      const result = await controller.login(loginDto);

      expect(result).toEqual(expectedResponse);
      expect(mockAuthService.login).toHaveBeenCalledWith(loginDto);
    });
  });

  describe('register', () => {
    it('should return registration response with token', async () => {
      const registerDto = {
        email: 'new@example.com',
        password: 'password123',
        name: 'New User',
      };
      const expectedResponse = {
        accessToken: 'jwt-token',
        user: { id: 2, email: 'new@example.com', name: 'New User' },
      };

      mockAuthService.register.mockResolvedValue(expectedResponse);

      const result = await controller.register(registerDto);

      expect(result).toEqual(expectedResponse);
      expect(mockAuthService.register).toHaveBeenCalledWith(registerDto);
    });

    it('should call authService.register with correct parameters', async () => {
      const registerDto = {
        email: 'another@example.com',
        password: 'securepass',
        name: 'Another User',
      };

      mockAuthService.register.mockResolvedValue({
        accessToken: 'token',
        user: { id: 3, email: registerDto.email, name: registerDto.name },
      });

      await controller.register(registerDto);

      expect(mockAuthService.register).toHaveBeenCalledTimes(1);
      expect(mockAuthService.register).toHaveBeenCalledWith(registerDto);
    });
  });
});
