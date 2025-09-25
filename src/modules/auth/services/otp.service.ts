import { Injectable } from '@nestjs/common';
import { BaseRepository } from '../../base/services/base-repository';
import { PrismaService } from '../../prisma/prisma.service';
import { Otp } from '@prisma/client';

@Injectable()
export class OtpService extends BaseRepository<Otp> {
  client: PrismaService['otp'];
  table = 'otp';

  events = [];

  auditLog = true;

  constructor(
    prismaService: PrismaService,
  ) {
    super({
      client: prismaService.otp,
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
