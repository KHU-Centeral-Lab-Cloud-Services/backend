import { ApiProperty } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import { IsNumber } from 'class-validator';

export class ServiceParamDto {
  @ApiProperty()
  @Transform(({ value }) => {
    return Number(value);
  })
  @IsNumber()
  serviceId: number;
}
