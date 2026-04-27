import { Body, Controller, Get, Param, Patch, Query } from '@nestjs/common';
import { PaymentService } from '../../modules/payment/payment/payment.service';
import { I18n, I18nContext } from 'nestjs-i18n';
import QueryBuilder from '../../utils/query-builder';
import { ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { IndexPaymentQueryDto } from '../../requests/payment/index-payment-query.dto';
import { UpdatePaymentStatusDto } from '../../requests/payment/update-payment-status.dto';

@ApiTags('admin')
@Controller('admin/payment')
export class PaymentAdminController {
  constructor(private readonly paymentService: PaymentService) {
  }

  @ApiOperation({ summary: 'List all payments' })
  @ApiResponse({ status: 200, description: 'List of payments' })
  @Get('/')
  async index(
    @Query() query: IndexPaymentQueryDto,
    @I18n() i18n: I18nContext,
  ): Promise<object> {
    const numericFields = ['id', 'userId', 'paymentCode'];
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

    const result = await this.paymentService.index(
      filters,
      sorts,
      pagination,
      includes,
    );

    return {
      message: i18n.t('payment.index.success'),
      data: result,
    };
  }

  @ApiOperation({ summary: 'Show payment' })
  @ApiResponse({ status: 200, description: 'Payment data' })
  @ApiResponse({ status: 404, description: 'Payment not found' })
  @Get('/:id')
  async show(
    @Param('id') id: number,
    @I18n() i18n: I18nContext,
  ): Promise<object> {
    const payment = await this.paymentService.findById(id);

    return {
      message: i18n.t('payment.show.success'),
      data: payment,
    };
  }

  @ApiOperation({ summary: 'Update payment status' })
  @ApiResponse({ status: 200, description: 'update payment status' })
  @ApiResponse({ status: 404, description: 'Payment not found' })
  @Patch('/:id/status')
  async updateStatus(
    @Param('id') id: number,
    @Body() body: UpdatePaymentStatusDto,
    @I18n() i18n: I18nContext,
  ): Promise<object> {
    const updated = await this.paymentService.update(id, {
      status: body.status,
    });

    return {
      message: i18n.t('payment.updateStatus.success'),
      data: updated,
    };
  }
}
