import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import * as bcrypt from 'bcrypt';
import { User } from './entities/user.entity';
import { UserRole } from '../../shared/enums/user-role.enum';

@Injectable()
export class UsersService {
  constructor(
    @InjectRepository(User)
    private readonly usersRepository: Repository<User>,
  ) {}

  findByEmail(email: string) {
    return this.usersRepository.findOne({
      where: { email },
      relations: ['tenant'],
    });
  }

  findById(id: string) {
    return this.usersRepository.findOne({
      where: { id },
      relations: ['tenant'],
    });
  }

  async create(params: {
    name: string;
    email: string;
    password: string;
    role: UserRole;
    tenantId: string;
  }) {
    const passwordHash = await bcrypt.hash(params.password, 10);
    const user = this.usersRepository.create({
      name: params.name,
      email: params.email,
      passwordHash,
      role: params.role,
      tenantId: params.tenantId,
    });

    return this.usersRepository.save(user);
  }

  validatePassword(user: User, password: string) {
    return bcrypt.compare(password, user.passwordHash);
  }
}
