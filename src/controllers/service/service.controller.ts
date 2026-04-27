import { Controller, Get, Param, Query, Request } from '@nestjs/common';
import { ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { Throttle } from '@nestjs/throttler';
import ThrottlerConfig from '../../config/throttler.config';
import { ServiceService } from '../../modules/service/services/service.service';
import { IndexServiceQueryDto } from '../../requests/service/index-service-query.dto';
import { I18n, I18nContext } from 'nestjs-i18n';
import QueryBuilder from '../../utils/query-builder';
import { ServiceParamDto } from '../../requests/service/service-param.dto';
import ServiceNotFoundException from '../../modules/service/exceptions/service-not-found.exception';

@ApiTags('service')
@Throttle(ThrottlerConfig.throttlers.public)
@Controller('service')
export class ServiceController {
  constructor(private readonly serviceService: ServiceService) {
  }

  @ApiOperation({ summary: 'List all services' })
  @ApiResponse({ status: 200, description: 'List all services' })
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


  @ApiOperation({ summary: 'Show a service by id' })
  @ApiResponse({ status: 200, description: 'Show a service' })
  @ApiResponse({ status: 404, description: 'Service not found' })
  @Get('/:serviceId')
  async show(
    @Request() req,
    @Param() params: ServiceParamDto,
    @I18n() i18n: I18nContext,
  ): Promise<object> {
    const service = await this.serviceService.findById(params.serviceId);
    if (!service) {
      throw new ServiceNotFoundException();
    }
    return {
      message: i18n.t('service.show.success'),
      data: service,
    };
  }
}
