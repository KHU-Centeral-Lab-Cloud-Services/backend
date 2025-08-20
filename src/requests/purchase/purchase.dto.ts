import { ApiProperty } from '@nestjs/swagger';
import { IsNumber } from 'class-validator';

export class PurchaseDto {
  @ApiProperty()
  @IsNumber()
  serviceId: number;
}