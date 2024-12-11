import { Injectable } from '@nestjs/common';
import { BaseRepository } from '../../base/services/base-repository';
import { PrismaService } from '../../prisma/prisma.service';
import { Otp } from '@prisma/client';
import { AuditLogService } from '../../audit-log/services/audit-log.service';

@Injectable()
export class OtpService extends BaseRepository<Otp> {
  client: PrismaService['otp'];
  table = 'otp';

  events = [];

  auditLog = true;

  constructor(
    prismaService: PrismaService,
    auditLogService: AuditLogService,
  ) {
    super({
      client: prismaService.otp,
      auditLogService: auditLogService,
    });
  }

  async findByIdentifier(identifier: string): Promise<Otp> {
    return this.client.findFirst({
      where: {
        AND: {
          identifier: identifier,
          deletedAt: null,
        },
      },
    });
  }
}
