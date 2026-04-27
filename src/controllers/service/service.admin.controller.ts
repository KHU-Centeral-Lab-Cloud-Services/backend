import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Post,
  Put,
  Query,
  Request,
  UseGuards,
} from '@nestjs/common';
import { ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { ServiceService } from '../../modules/service/services/service.service';
import { Throttle } from '@nestjs/throttler';
import ThrottlerConfig from '../../config/throttler.config';
import { I18n, I18nContext } from 'nestjs-i18n';
import { CreateServiceDto } from '../../requests/service/create-service.dto';
import { IndexServiceQueryDto } from '../../requests/service/index-service-query.dto';
import QueryBuilder from '../../utils/query-builder';
import { ServiceParamDto } from '../../requests/service/service-param.dto';
import ServiceNotFoundException from '../../modules/service/exceptions/service-not-found.exception';
import { UpdateServiceDto } from '../../requests/service/update-service.dto';
import { UserGuard } from '../../guards/user.guard';

@ApiTags('admin')
@Throttle(ThrottlerConfig.throttlers.public)
@UseGuards(UserGuard)
@Controller('admin/service')
export class ServiceAdminController {
  constructor(private readonly serviceService: ServiceService) {
  }

  @ApiOperation({ summary: 'Create a new service' })
  @ApiResponse({ status: 200, description: 'Create a new service' })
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

  @ApiOperation({ summary: 'Delete service by id' })
  @ApiResponse({ status: 200, description: 'Delete a service' })
  @ApiResponse({ status: 404, description: 'Service not found' })
  @Delete('/:serviceId')
  async delete(
    @Request() req,
    @Param() params: ServiceParamDto,
    @I18n() i18n: I18nContext,
  ): Promise<object> {
    const service = await this.serviceService.findById(params.serviceId);
    if (!service) {
      throw new ServiceNotFoundException();
    }
    const result = await this.serviceService.delete(service.id);
    return {
      message: i18n.t('service.delete.success'),
      data: result,
    };
  }

  @ApiOperation({ summary: 'Update service by id' })
  @ApiResponse({ status: 200, description: 'Update a service' })
  @ApiResponse({ status: 404, description: 'Service not found' })
  @Put('/:serviceId')
  async update(
    @Request() req,
    @Param() params: ServiceParamDto,
    @Body() inputs: UpdateServiceDto,
    @I18n() i18n: I18nContext,
  ): Promise<object> {
    const service = await this.serviceService.findById(params.serviceId);
    if (!service) {
      throw new ServiceNotFoundException();
    }
    const result = await this.serviceService.update(service.id, inputs);

    return {
      message: i18n.t('service.update.success'),
      data: result,
    };
  }
}
