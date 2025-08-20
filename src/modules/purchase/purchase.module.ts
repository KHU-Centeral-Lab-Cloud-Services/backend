import { Module } from '@nestjs/common';
import { PurchaseService } from './services/purchase.service';
import { PurchaseUtilService } from './services/purchase-util.service';
import { ServiceModule } from '../service/service.module';
import { PaymentModule } from '../payment/payment.module';
import { UserModule } from '../user/user.module';

@Module({
  providers: [PurchaseService, PurchaseUtilService],
  exports: [PurchaseService, PurchaseUtilService],
  imports: [ServiceModule, PaymentModule, UserModule],
})
export class PurchaseModule {}
