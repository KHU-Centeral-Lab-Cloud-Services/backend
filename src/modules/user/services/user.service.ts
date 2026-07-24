import { Injectable } from '@nestjs/common';
import { BaseRepository } from '../../base/services/base-repository';
import { PrismaService } from '../../prisma/prisma.service';
import { User } from '@prisma/client';
import { EventEmitter2 } from '@nestjs/event-emitter';

export type UserType = User;

@Injectable()
export class UserService extends BaseRepository<User> {
  client: PrismaService['user'];
  table = 'user';

  events = [];

  auditLog = true;

  hiddenItems = ['password'];

  constructor(prismaService: PrismaService, eventEmitter: EventEmitter2) {
    super({
      client: prismaService.user,
      eventEmitter: eventEmitter,
    });
  }

  async findByEmail(email: string) {
    return this.client.findFirst({
      where: {
        AND: {
          email: email,
        },
      },
    });
  }

  async findByNationalCode(code: string) {
    return this.client.findFirst({
      where: {
        nationalCode: code,
      },
    });
  }
}
