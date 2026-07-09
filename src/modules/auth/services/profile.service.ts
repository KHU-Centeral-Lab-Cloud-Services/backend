import { Injectable } from '@nestjs/common';
import { AuthGroup, CustomerProfile } from '@prisma/client';
import { BaseRepository } from 'src/modules/base/services/base-repository';
import { PrismaService } from 'src/modules/prisma/prisma.service';

@Injectable()
export class customerProfileService extends BaseRepository<CustomerProfile> {
  client: PrismaService['customerProfile'];
  table = 'customerProfile';

  events = [];

  auditLog = false;

  constructor(prismaService: PrismaService) {
    super({
      client: prismaService.customerProfile,
    });
  }
}
