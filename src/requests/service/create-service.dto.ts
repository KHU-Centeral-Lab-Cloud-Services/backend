import { ApiProperty } from '@nestjs/swagger';
import { IsBoolean, IsIn, IsNumber, IsString } from 'class-validator';
import ServiceConfig from '../../config/service.config';

export class CreateServiceDto {
  @ApiProperty()
  @IsString()
  title: string;

  @ApiProperty()
  @IsIn(ServiceConfig.serviceConfiguration.ram, {
    message: `The ram should be one of the following values: ${ServiceConfig.serviceConfiguration.ram}`
  })
  ram: number;

  @ApiProperty()
  @IsIn(ServiceConfig.serviceConfiguration.cpuCore, {
    message: `Cpu cores should be one of the following values: ${ServiceConfig.serviceConfiguration.cpuCore}`
  })
  cpuCore: number;

  @ApiProperty()
  @IsIn(ServiceConfig.serviceConfiguration.storage, {
    message:
      `Storage must be one of the following values: ${ServiceConfig.serviceConfiguration.storage}`,
  })
  storage: number;

  @ApiProperty()
  @IsNumber()
  duration: number;

  @ApiProperty()
  @IsNumber()
  price: number;

  @ApiProperty()
  @IsBoolean()
  graphic: boolean;
}
