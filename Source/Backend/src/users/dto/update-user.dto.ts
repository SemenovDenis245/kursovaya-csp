import { IsEmail, IsOptional, IsString, MinLength } from 'class-validator';

export class UpdateUserDto {
  @IsEmail({}, { message: 'Некорректный email' })
  @IsOptional()
  email?: string;

  @IsString()
  @IsOptional()
  @MinLength(3, { message: 'Имя должно быть не менее 3 символов' })
  fullName?: string;

  @IsString()
  @IsOptional()
  @MinLength(6, { message: 'Пароль должен быть не менее 6 символов' })
  password?: string;
}
