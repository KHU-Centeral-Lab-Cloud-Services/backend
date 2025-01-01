import { Body, Controller, Post, Request } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { ServiceService } from '../../modules/service/services/service.service';
import { Throttle } from '@nestjs/throttler';
import ThrottlerConfig from '../../config/throttler.config';
import { I18n, I18nContext } from 'nestjs-i18n';
import { CreateServiceDto } from '../../requests/service/create-service.dto';


@ApiTags('admin')
@Throttle(ThrottlerConfig.throttlers.public)
@Controller('admin/service')
export class ServiceAdminController {
  constructor(private readonly serviceService: ServiceService) {}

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
}
