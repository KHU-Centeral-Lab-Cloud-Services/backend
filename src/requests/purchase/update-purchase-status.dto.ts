import { ApiProperty } from '@nestjs/swagger';
import { IsEnum } from 'class-validator';
import { PurchaseStatusEnum } from './index-purchase-query.dto';

export class UpdatePurchaseStatusDto {
  @ApiProperty({ enum: PurchaseStatusEnum })
  @IsEnum(PurchaseStatusEnum)
  status: PurchaseStatusEnum;
}


