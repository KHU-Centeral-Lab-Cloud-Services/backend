import {
  IsEmail,
  IsEnum,
  IsNumber,
  IsOptional,
  IsString,
  Length,
  IsNumberString,
} from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';import { DevicePlatformEnum } from '../../modules/auth/enum/device-platform.enum';

export class LoginDto {
  @ApiProperty({ description: 'National ID' })
  @IsNumberString()
  @Length(10, 10)
  nationalId: string;

  @ApiProperty({ description: 'Email' })
  @IsEmail()
  email: string;

  @ApiPropertyOptional({ description: 'Password' })
  @IsString()
  @IsOptional()
  password: string;
}
