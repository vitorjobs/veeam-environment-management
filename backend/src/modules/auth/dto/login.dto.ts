import { IsEmail, IsString, MinLength } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class LoginDto {
  @ApiProperty({ example: 'analista@gestao.local' })
  @IsEmail({}, { message: 'Informe um e-mail valido.' })
  email!: string;

  @ApiProperty({ example: 'Analista@123' })
  @IsString()
  @MinLength(6, { message: 'A senha deve ter no minimo 6 caracteres.' })
  password!: string;
}
