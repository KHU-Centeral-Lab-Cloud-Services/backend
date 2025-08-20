import { Module } from '@nestjs/common';
import { PaymentService } from './payment/payment.service';
import { PaymentUtilService } from './payment/payment-util.service';

@Module({
  providers: [PaymentService, PaymentUtilService],
  exports: [PaymentService, PaymentUtilService],
})
export class PaymentModule {}
