import { Body, Controller, Get, Param, Patch, Query } from '@nestjs/common';
import { PurchaseService } from '../../modules/purchase/services/purchase.service';
import { PaymentService } from '../../modules/payment/payment/payment.service';
import { I18n, I18nContext } from 'nestjs-i18n';
import QueryBuilder from '../../utils/query-builder';
import { ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import {
  IndexPurchaseQueryDto,
  PurchaseStatusEnum,
} from '../../requests/purchase/index-purchase-query.dto';
import { PaymentItemTypeEnum } from '../../modules/payment/enums/payment-item-type-enum';
import { UpdatePurchaseStatusDto } from '../../requests/purchase/update-purchase-status.dto';

@ApiTags('admin')
@Controller('admin/purchase')
export class PurchaseAdminController {
  constructor(
    private readonly purchaseService: PurchaseService,
    private readonly paymentService: PaymentService,
  ) {
  }

  @ApiOperation({ summary: 'List all purchases' })
  @ApiResponse({ status: 200, description: 'List of all purchases' })
  @Get('/')
  async index(
    @Query() query: IndexPurchaseQueryDto,
    @I18n() i18n: I18nContext,
  ): Promise<object> {
    const numericFields = ['id', 'userId'];
    const searchFields = [];
    const existFields = [];

    const { filters, sorts, pagination, includes } = QueryBuilder.index({
      numericFields: numericFields,
      searchFields: searchFields,
      existFields: existFields,
      query: query,
    });

    if (query.status) {
      filters['status'] = query.status;
    }

    const purchases = await this.purchaseService.index(
      filters,
      sorts,
      pagination,
      includes,
    );

    const withPayments = await Promise.all(
      purchases.map(async (purchase) => {
        const payment = await this.paymentService.findByItemTypeAndItemId(
          PaymentItemTypeEnum.PURCHASE,
          purchase.id,
        );
        return {
          ...purchase,
          payment,
        };
      }),
    );

    return {
      message: i18n.t('purchase.admin.index.success'),
      data: withPayments,
    };
  }

  @ApiOperation({ summary: 'Show a purchase' })
  @ApiResponse({ status: 200, description: 'Purchase data' })
  @ApiResponse({ status: 404, description: 'Purchase not found' })
  @Get('/:id')
  async show(
    @Param('id') id: number,
    @I18n() i18n: I18nContext,
  ): Promise<object> {
    const purchase = await this.purchaseService.findById(id);

    const payment = await this.paymentService.findByItemTypeAndItemId(
      PaymentItemTypeEnum.PURCHASE,
      purchase.id,
    );

    return {
      message: i18n.t('purchase.admin.show.success'),
      data: {
        ...purchase,
        payment,
      },
    };
  }

  @ApiOperation({summary: 'Update purchase status' })
  @ApiResponse({ status: 200, description: 'Update purchase status' })
  @Patch('/:id/status')
  async updateStatus(
    @Param('id') id: number,
    @Body() body: UpdatePurchaseStatusDto,
    @I18n() i18n: I18nContext,
  ): Promise<object> {
    if (
      body.status !== PurchaseStatusEnum.REJECTED &&
      body.status !== PurchaseStatusEnum.SUCCESS
    ) {
      body.status = PurchaseStatusEnum.REJECTED;
    }

    const updated = await this.purchaseService.update(id, {
      status: body.status,
    });

    return {
      message: i18n.t('purchase.admin.updateStatus.success'),
      data: updated,
    };
  }
}


