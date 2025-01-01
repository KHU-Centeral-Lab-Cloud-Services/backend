import { Injectable } from '@nestjs/common';
import { BaseRepository } from '../../base/services/base-repository';
import { Service } from '@prisma/client';
import { PrismaService } from '../../prisma/prisma.service';
import { AuditLogService } from '../../audit-log/services/audit-log.service';
import { EventEmitter2 } from '@nestjs/event-emitter';

@Injectable()
export class ServiceService extends BaseRepository<Service> {
  client: PrismaService['service'];
  table = 'service';

  events = [];

  auditLog = true;

  constructor(
    prismaService: PrismaService,
    auditLogService: AuditLogService,
    eventEmitter: EventEmitter2,
  ) {
    super({
      client: prismaService.service,
      auditLogService: auditLogService,
      eventEmitter: eventEmitter,
    });
  }
}
