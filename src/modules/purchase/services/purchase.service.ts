import { Injectable } from '@nestjs/common';
import { BaseRepository } from '../../base/services/base-repository';
import { Purchase } from '@prisma/client';
import { PrismaService } from '../../prisma/prisma.service';
import { AuditLogService } from '../../audit-log/services/audit-log.service';
import { EventEmitter2 } from '@nestjs/event-emitter';

@Injectable()
export class PurchaseService extends BaseRepository<Purchase> {
  client: PrismaService['purchase'];
  table = 'purchase';

  events = [];

  auditLog = true;

  constructor(
    prismaService: PrismaService,
    auditLogService: AuditLogService,
    eventEmitter: EventEmitter2,
  ) {
    super({
      client: prismaService.purchase,
      auditLogService: auditLogService,
      eventEmitter: eventEmitter,
    });
  }

  async findUserPurchases(userId: number) {
    return this.client.findMany({
      where: {
        deletedAt: null,
        userId: userId,
      },
      include: {
        service: true,
      },
    });
  }
}
