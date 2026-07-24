import { Injectable } from '@nestjs/common';
import { AuthGroup, Wallet } from '@prisma/client';
import { BaseRepository } from 'src/modules/base/services/base-repository';
import { PrismaService } from 'src/modules/prisma/prisma.service';

@Injectable()
export class WalletService extends BaseRepository<Wallet> {
  client: PrismaService['wallet'];
  table = 'wallet';

  events = [];

  auditLog = false;

  constructor(prismaService: PrismaService) {
    super({
      client: prismaService.wallet,
    });
  }
}
