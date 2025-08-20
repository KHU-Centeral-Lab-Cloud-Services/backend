import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsBoolean, IsIn, IsNumber, IsOptional, IsString } from 'class-validator';
import ServiceConfig from '../../config/service.config';

export class UpdateServiceDto {
  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  title?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsIn(ServiceConfig.serviceConfiguration.ram, {
    message: `The ram should be one of the following values: ${ServiceConfig.serviceConfiguration.ram}`
  })
  @IsNumber()
  ram?: number;

  @ApiPropertyOptional()
  @IsOptional()
  @IsIn(ServiceConfig.serviceConfiguration.cpuCore, {
    message: `Cpu cores should be one of the following values: ${ServiceConfig.serviceConfiguration.cpuCore}`
  })
  @IsNumber()
  cpuCore?: number;

  @ApiPropertyOptional()
  @IsOptional()
  @IsIn(ServiceConfig.serviceConfiguration.storage, {
    message:
      `Storage must be one of the following values: ${ServiceConfig.serviceConfiguration.storage}`,
  })
  @IsNumber()
  storage?: number;

  @ApiPropertyOptional()
  @IsOptional()
  @IsNumber()
  duration?: number;

  @ApiPropertyOptional()
  @IsOptional()
  @IsNumber()
  price?: number;

  @ApiPropertyOptional()
  @IsOptional()
  @IsBoolean()
  graphic?: boolean;
}