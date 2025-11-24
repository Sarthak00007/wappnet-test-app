import { IsEmail, IsString, MinLength, IsOptional } from 'class-validator';

export class CreateUserDto {
  @IsEmail()
  email: string;

  @IsString()
  @MinLength(6)
  @IsOptional()
  password?: string;

  @IsString()
  name: string;

  @IsString()
  @IsOptional()
  oauthProvider?: string;

  @IsString()
  @IsOptional()
  oauthId?: string;
}
