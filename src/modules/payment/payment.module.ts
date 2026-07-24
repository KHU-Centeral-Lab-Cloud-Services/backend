import { Module } from '@nestjs/common';
import { PaymentService } from './payment/payment.service';
import { PaymentUtilService } from './payment/payment-util.service';
import { WalletService } from './services/wallet.service';

@Module({
  providers: [PaymentService, PaymentUtilService, WalletService],
  exports: [PaymentService, PaymentUtilService, WalletService],
})
export class PaymentModule {}
