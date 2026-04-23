import { Injectable } from '@nestjs/common';
import { PaymentService } from './payment.service';
import { PaymentItemTypeEnum } from '../enums/payment-item-type-enum';
import { PaymentStatusEnum } from '../enums/payment-status-enum';
import PaymentConfig from '../../../config/payment.config';

@Injectable()
export class PaymentUtilService {
  constructor(private readonly paymentService: PaymentService) {
  }

  async createPayment(
    itemType: PaymentItemTypeEnum,
    itemId: number,
    price: number,
  ) {
    const payment = await this.paymentService.create({
      itemType: itemType,
      itemId: itemId,
      status: PaymentStatusEnum.PENDING,
    });
    const paymentUrl = `${PaymentConfig.baseUrl}/pay/${price}`; //TODO: update later
    return {
      ...payment,
      paymentUrl,
    };
  }
}
