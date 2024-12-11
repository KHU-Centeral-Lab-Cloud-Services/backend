import { PrismaService } from '../../prisma/prisma.service';
import { Injectable } from '@nestjs/common';
import { BaseRepository } from '../../base/services/base-repository';
import { Device } from '@prisma/client';
import { AuditLogService } from '../../audit-log/services/audit-log.service';
import { EventEmitter2 } from '@nestjs/event-emitter';

@Injectable()
export class DeviceService extends BaseRepository<Device> {
  client: PrismaService['device'];
  table = 'device';

  events = [];

  auditLog = true;

  constructor(
    prismaService: PrismaService,
    auditLogService: AuditLogService,
    eventEmitter: EventEmitter2,
  ) {
    super({
      client: prismaService.device,
      auditLogService: auditLogService,
      eventEmitter: eventEmitter,
    });
  }

  async findWithUUID(uuid: string) {
    return this.client.findFirst({
      where: {
        uuid: uuid,
      },
    });
  }
}
