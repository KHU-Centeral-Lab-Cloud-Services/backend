import { Module } from '@nestjs/common';
import { ServiceService } from './services/service.service';

@Module({
  providers: [ServiceService],
  exports: [ServiceService],
})
export class ServiceModule {}
