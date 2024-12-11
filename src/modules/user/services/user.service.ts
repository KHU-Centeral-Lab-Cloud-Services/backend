import { Injectable } from '@nestjs/common';
import { BaseRepository } from '../../base/services/base-repository';
import { PrismaService } from '../../prisma/prisma.service';
import { User } from '@prisma/client';
import { AuditLogService } from '../../audit-log/services/audit-log.service';
import { EventEmitter2 } from '@nestjs/event-emitter';

export type UserType = User;

@Injectable()
export class UserService extends BaseRepository<User> {
  client = PrismaService['user'];
  table = 'user';

  events = [];

  auditLog = true;

  hiddenItems = ['password'];

  constructor(
    prismaService: PrismaService,
    auditLogService: AuditLogService,
    eventEmitter: EventEmitter2,
  ) {
    super({
      client: prismaService.user,
      auditLogService: auditLogService,
      eventEmitter: eventEmitter,
    });
  }

  async findByEmail(email: string) {
    return this.client.findFirst({
      where: {
        AND: {
          email: email,
          deletedAt: null,
        },
      },
    });
  }
}
