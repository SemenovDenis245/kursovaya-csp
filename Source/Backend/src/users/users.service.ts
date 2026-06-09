/* eslint-disable @typescript-eslint/no-unsafe-member-access */
/* eslint-disable @typescript-eslint/no-unsafe-call */
/* eslint-disable @typescript-eslint/no-unsafe-assignment */
import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { User } from 'src/entities/user.entity';
import { Repository } from 'typeorm';
import { CreateUserDto } from './dto/create-user.dto';
import * as bcrypt from 'bcrypt';
import { UpdateUserDto } from './dto/update-user.dto';

@Injectable()
export class UsersService {
  constructor(
    @InjectRepository(User)
    private usersRepository: Repository<User>,
  ) {}

  // CREATE - создание пользователя
  async create(createUserDto: CreateUserDto): Promise<User> {
    // Хеширование пароля
    const saltRounds = 10;
    const passwordHash = await bcrypt.hash(createUserDto.password, saltRounds);

    const user = this.usersRepository.create({
      email: createUserDto.email,
      fullName: createUserDto.fullName,
      passwordHash: passwordHash,
    });

    return await this.usersRepository.save(user);
  }

  // READ ALL - Получение всех пользователей
  async findAll(): Promise<User[]> {
    return await this.usersRepository.find();
  }

  // READ ONE - Получение пользователя по ID
  async findOne(id: number): Promise<User> {
    const user = await this.usersRepository.findOne({ where: { id } });
    if (!user) {
      throw new NotFoundException(`Пользователь с ID ${id} не найден`);
    }
    return user;
  }

  // UPDATE - Обновить данные пользователя
  async update(id: number, updateUserDto: UpdateUserDto): Promise<User> {
    const user = await this.findOne(id);

    // Если меняем пароль - хешируем
    if (updateUserDto.password) {
      const saltRounds = 10;
      const hashedPassword = await bcrypt.hash(
        updateUserDto.password,
        saltRounds,
      );
      user.passwordHash = hashedPassword;
      delete updateUserDto.password;
    }

    Object.assign(user, updateUserDto);
    return await this.usersRepository.save(user);
  }

  // DELETE - Удаление пользователя
  async remove(id: number): Promise<void> {
    const user = await this.findOne(id);
    await this.usersRepository.remove(user);
  }
}
