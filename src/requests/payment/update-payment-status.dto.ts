import { ApiProperty } from '@nestjs/swagger';
import { IsEnum } from 'class-validator';
import { PaymentStatusEnum } from '../../modules/payment/enums/payment-status-enum';

export class UpdatePaymentStatusDto {
  @ApiProperty({ enum: PaymentStatusEnum })
  @IsEnum(PaymentStatusEnum)
  status: PaymentStatusEnum;
}


