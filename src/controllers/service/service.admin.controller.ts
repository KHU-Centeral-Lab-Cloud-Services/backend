import { Body, Controller, Get, Post, Query, Request } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { ServiceService } from '../../modules/service/services/service.service';
import { Throttle } from '@nestjs/throttler';
import ThrottlerConfig from '../../config/throttler.config';
import { I18n, I18nContext } from 'nestjs-i18n';
import { CreateServiceDto } from '../../requests/service/create-service.dto';
import { IndexServiceQueryDto } from '../../requests/service/index-service-query.dto';
import QueryBuilder from '../../utils/query-builder';


@ApiTags('admin')
@Throttle(ThrottlerConfig.throttlers.public)
@Controller('admin/service')
export class ServiceAdminController {
  constructor(private readonly serviceService: ServiceService) {
  }

  @Post('/')
  async create(
    @Request() req,
    @Body() inputs: CreateServiceDto,
    @I18n() i18n: I18nContext,
  ): Promise<object> {
    const newService = await this.serviceService.create(inputs, {
      actionBy: req?.user?.id,
    });

    return {
      message: i18n.t('service.create.success'),
      data: newService,
    };
  }

  @Get('/')
  async index(
    @Request() req,
    @Query() query: IndexServiceQueryDto,
    @I18n() i18n: I18nContext,
  ): Promise<object> {
    const numericFields = ['id'];

    const searchFields = ['title'];

    const existFields = [];

    const { filters, sorts, pagination, includes } = QueryBuilder.index({
      numericFields: numericFields,
      searchFields: searchFields,
      existFields: existFields,
      query: query,
    });
    filters['price'] = { lte: query.price };
    filters['duration'] = { lte: query.duration };

    const result = await this.serviceService.index(
      filters,
      sorts,
      pagination,
      includes,
    );

    return {
      message: i18n.t('service.index.success'),
      data: result,
    };
  }
}
