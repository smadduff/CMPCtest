import { Test, TestingModule } from '@nestjs/testing';
import { getModelToken } from '@nestjs/sequelize';
import { ConflictException } from '@nestjs/common';
import { UsersService } from '../src/users/users.service';
import { User } from '../src/users/entities/user.entity';
import { LoggerService } from '../src/common/services/logger.service';

describe('UsersService', () => {
  let service: UsersService;

  const mockUser = {
    id: 1,
    email: 'test@example.com',
    password: 'hashedPassword',
    name: 'Test User',
  };

  const mockUserModel = {
    findOne: jest.fn(),
    findByPk: jest.fn(),
    create: jest.fn(),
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
        UsersService,
        { provide: getModelToken(User), useValue: mockUserModel },
        { provide: LoggerService, useValue: mockLoggerService },
      ],
    }).compile();

    service = module.get<UsersService>(UsersService);

    jest.clearAllMocks();
  });

  describe('findByEmail', () => {
    it('should return a user by email', async () => {
      mockUserModel.findOne.mockResolvedValue(mockUser);

      const result = await service.findByEmail('test@example.com');

      expect(result).toEqual(mockUser);
      expect(mockUserModel.findOne).toHaveBeenCalledWith({
        where: { email: 'test@example.com' },
      });
    });

    it('should return null when user not found', async () => {
      mockUserModel.findOne.mockResolvedValue(null);

      const result = await service.findByEmail('notfound@example.com');

      expect(result).toBeNull();
    });
  });

  describe('findById', () => {
    it('should return a user by id', async () => {
      mockUserModel.findByPk.mockResolvedValue(mockUser);

      const result = await service.findById(1);

      expect(result).toEqual(mockUser);
      expect(mockUserModel.findByPk).toHaveBeenCalledWith(1);
    });

    it('should return null when user not found', async () => {
      mockUserModel.findByPk.mockResolvedValue(null);

      const result = await service.findById(999);

      expect(result).toBeNull();
    });
  });

  describe('onModuleInit (seedDefaultUser)', () => {
    it('should create default user if not exists', async () => {
      mockUserModel.findOne.mockResolvedValue(null);
      mockUserModel.create.mockResolvedValue(mockUser);

      await service.onModuleInit();

      expect(mockUserModel.findOne).toHaveBeenCalledWith({
        where: { email: 'admin@cmpc.com' },
      });
      expect(mockUserModel.create).toHaveBeenCalledWith({
        email: 'admin@cmpc.com',
        password: 'password123',
        name: 'Administrador',
      });
      expect(mockLoggerService.log).toHaveBeenCalled();
    });

    it('should not create default user if already exists', async () => {
      mockUserModel.findOne.mockResolvedValue(mockUser);

      await service.onModuleInit();

      expect(mockUserModel.create).not.toHaveBeenCalled();
    });
  });

  describe('create', () => {
    const newUserData = {
      email: 'new@example.com',
      password: 'password123',
      name: 'New User',
    };

    const createdUser = {
      id: 2,
      email: 'new@example.com',
      password: 'hashedPassword',
      name: 'New User',
    };

    it('should create a new user when email does not exist', async () => {
      mockUserModel.findOne.mockResolvedValue(null);
      mockUserModel.create.mockResolvedValue(createdUser);

      const result = await service.create(newUserData);

      expect(result).toEqual(createdUser);
      expect(mockUserModel.findOne).toHaveBeenCalledWith({
        where: { email: 'new@example.com' },
      });
      expect(mockUserModel.create).toHaveBeenCalledWith(newUserData);
      expect(mockLoggerService.audit).toHaveBeenCalledWith(
        'REGISTER',
        'User',
        2,
        2,
        { email: 'new@example.com' },
      );
    });

    it('should throw ConflictException when email already exists', async () => {
      mockUserModel.findOne.mockResolvedValue(mockUser);

      await expect(service.create(newUserData)).rejects.toThrow(
        ConflictException,
      );
      expect(mockUserModel.create).not.toHaveBeenCalled();
    });
  });
});
