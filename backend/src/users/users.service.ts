import { Injectable, OnModuleInit, ConflictException } from '@nestjs/common';
import { InjectModel } from '@nestjs/sequelize';
import { User } from './entities/user.entity';
import { LoggerService } from '../common/services/logger.service';

export interface CreateUserData {
  email: string;
  password: string;
  name: string;
}

@Injectable()
export class UsersService implements OnModuleInit {
  constructor(
    @InjectModel(User)
    private readonly userModel: typeof User,
    private readonly logger: LoggerService,
  ) {}

  async onModuleInit() {
    await this.seedDefaultUser();
  }

  private async seedDefaultUser() {
    const existingUser = await this.userModel.findOne({
      where: { email: 'admin@cmpc.com' },
    });

    if (!existingUser) {
      await this.userModel.create({
        email: 'admin@cmpc.com',
        password: 'password123',
        name: 'Administrador',
      });
      this.logger.log('Default user created: admin@cmpc.com', 'UsersService');
    }
  }

  async findByEmail(email: string): Promise<User | null> {
    return this.userModel.findOne({ where: { email } });
  }

  async findById(id: number): Promise<User | null> {
    return this.userModel.findByPk(id);
  }

  async create(data: CreateUserData): Promise<User> {
    const existingUser = await this.findByEmail(data.email);

    if (existingUser) {
      throw new ConflictException('El correo electrónico ya está registrado');
    }

    const user = await this.userModel.create({
      email: data.email,
      password: data.password,
      name: data.name,
    });

    this.logger.audit('REGISTER', 'User', user.id, user.id, {
      email: user.email,
    });

    return user;
  }
}
