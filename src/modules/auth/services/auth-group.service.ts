import { Injectable } from '@nestjs/common';
import { AuthGroup } from '@prisma/client';
import { BaseRepository } from 'src/modules/base/services/base-repository';
import { PrismaService } from 'src/modules/prisma/prisma.service';

@Injectable()
export class AuthGroupService extends BaseRepository<AuthGroup> {
  client: PrismaService['authGroup'];
  table = 'authGroup';

  events = [];

  auditLog = false;

  constructor(prismaService: PrismaService) {
    super({
      client: prismaService.authGroup,
    });
  }
}
