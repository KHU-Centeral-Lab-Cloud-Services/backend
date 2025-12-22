import { Global, Module } from '@nestjs/common';
import { AuditLogService } from './services/audit-log.service';

@Global()
@Module({
  imports: [],
  providers: [AuditLogService],
  exports: [AuditLogService],
})
export class AuditLogModule {}
