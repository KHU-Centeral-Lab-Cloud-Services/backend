import {
  Body,
  Controller,
  Get,
  Param,
  Post, Put,
  Request,
  UseGuards,
} from '@nestjs/common';
import { PurchaseService } from '../../modules/purchase/services/purchase.service';
import { ServiceService } from '../../modules/service/services/service.service';
import { UserService } from '../../modules/user/services/user.service';
import { PurchaseDto } from '../../requests/purchase/purchase.dto';
import { I18n, I18nContext } from 'nestjs-i18n';
import UserNotFoundException from '../../modules/user/exceptions/user-not-found.exception';
import ServiceNotFoundException from '../../modules/service/exceptions/service-not-found.exception';
import { PurchaseUtilService } from '../../modules/purchase/services/purchase-util.service';
import { PaymentService } from '../../modules/payment/payment/payment.service';
import { PaymentItemTypeEnum } from '../../modules/payment/enums/payment-item-type-enum';
import { PaymentStatusEnum } from '../../modules/payment/enums/payment-status-enum';
import { ApiOperation, ApiResponse } from '@nestjs/swagger';

@UseGuards(UseGuards)
@Controller('purchase')
export class PurchaseController {
  constructor(
    private readonly purchaseService: PurchaseService,
    private readonly serviceService: ServiceService,
    private readonly userService: UserService,
    private readonly purchaseUtilService: PurchaseUtilService,
    private readonly paymentService: PaymentService,
  ) {
  }

  @ApiOperation({ summary: 'Purchase' })
  @ApiResponse({ status: 200, description: 'Purchase' })
  @ApiResponse({ status: 404, description: 'Service not found' })
  @ApiResponse({ status: 404, description: 'User not found' })
  @Post('')
  async purchase(
    @Request() req,
    @Body() inputs: PurchaseDto,
    @I18n() i18n: I18nContext,
  ): Promise<object> {
    const user = await this.userService.findById(req?.user?.id);
    const service = await this.serviceService.findById(inputs.serviceId);
    if (!user) {
      throw new UserNotFoundException();
    }
    if (!service) {
      throw new ServiceNotFoundException();
    }

    const result = await this.purchaseUtilService.purchase(service.id, user.id);

    return {
      message: i18n.t('purchase.success'),
      data: result,
    };
  }

  @ApiOperation({ summary: 'List user purchases' })
  @ApiResponse({ status: 200, description: 'list of user purchases' })
  @Get('')
  async index(@Request() req, @I18n() i18n: I18nContext): Promise<object> {
    const user = await this.userService.findById(req?.user?.id);
    if (!user) {
      throw new UserNotFoundException();
    }

    const purchases = await this.purchaseService.findUserPurchases(user.id);

    return {
      message: i18n.t('purchase.index.success'),
      data: purchases,
    };
  }

  @ApiOperation({ summary: 'Show a purchase' })
  @ApiResponse({ status: 200, description: 'Purchase data' })
  @ApiResponse({ status: 404, description: 'Purchase not found' })
  @Get(':id')
  async show(
    @Request() req,
    @Param('purchaseId') purchaseId: number,
    @I18n() i18n: I18nContext,
  ): Promise<object> {
    const user = await this.userService.findById(req?.user?.id);
    if (!user) {
      throw new UserNotFoundException();
    }

    const purchase = await this.purchaseService.findById(purchaseId);
    if (!purchase) {
      throw new Error('purchase not found');
    }

    return {
      message: i18n.t('purchase.show.success'),
      data: purchase,
    };
  }

  @ApiOperation({ summary: 'Pay for a purchase' })
  @ApiResponse({
    status: 200,
    description: 'Pay for a purchase, returning a purchase',
  })
  @ApiResponse({ status: 404, description: 'Purchase not found' })
  @Put('/pay')
  async payPurchase(
    @Request() req,
    @Param('purchaseId') purchaseId: number,
    @Body('paymentCode') paymentCode: number,
    @I18n() i18n: I18nContext,
  ): Promise<object> {
    const purchase = await this.purchaseService.findById(purchaseId);

    if (!purchase) {
      throw new Error('purchase not found.');
    }

    const payment = await this.paymentService.findByItemTypeAndItemId(
      PaymentItemTypeEnum.PURCHASE,
      purchase.id,
    );
    if (!payment) {
      throw new Error('no payment record found for this purchase');
    }

    const result = await this.paymentService.update(payment.id, {
      paymentCode: paymentCode,
      status: PaymentStatusEnum.NEED_ADMIN_APPROVAL,
    });

    return {
      message: i18n.t('purchase.payment.success'),
      data: result,
    };
  }
}
