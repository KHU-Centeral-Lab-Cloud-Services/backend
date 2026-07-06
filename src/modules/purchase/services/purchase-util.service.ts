import { Injectable } from '@nestjs/common';
import { PurchaseService } from './purchase.service';
import { ServiceService } from '../../service/services/service.service';
import { PaymentService } from '../../payment/payment/payment.service';
import { UserService } from '../../user/services/user.service';
import { PaymentItemTypeEnum } from '../../payment/enums/payment-item-type-enum';
import { PaymentUtilService } from '../../payment/payment/payment-util.service';

@Injectable()
export class PurchaseUtilService {
  constructor(
    private readonly purchaseService: PurchaseService,
    private readonly serviceService: ServiceService,
    private readonly paymentService: PaymentService,
    private readonly userService: UserService,
    private readonly paymentUtilService: PaymentUtilService,
  ) {
  }

  async purchase(serviceId: number, userId: bigint) {
    const user = await this.userService.findById(Number(userId));
    const service = await this.serviceService.findById(serviceId);

    const purchase = await this.purchaseService.create({
      serviceId: service.id,
      userId: user.id,
    });

    const payment = await this.paymentUtilService.createPayment(
      PaymentItemTypeEnum.PURCHASE,
      purchase.id,
      service.price,
    );

    return {
      ...purchase,
      payment: payment,
    };
  }
}
