import { BaseIndexQueryDto } from '../../modules/base/requests/base-index-query.dto';
import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsEnum, IsOptional, IsString } from 'class-validator';

export enum PurchaseStatusEnum {
  PENDING = 'pending',
  PAID = 'paid',
  SUCCESS = 'success',
  CANCELED = 'canceled',
  REJECTED = 'rejected',
}

export class IndexPurchaseQueryDto extends BaseIndexQueryDto {
  @ApiPropertyOptional({ enum: PurchaseStatusEnum })
  @IsOptional()
  @IsEnum(PurchaseStatusEnum)
  status?: PurchaseStatusEnum;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  userId?: string;
}


