import { Injectable } from '@nestjs/common';
import { BaseRepository } from '../../base/services/base-repository';
import { Message } from '@prisma/client';
import { PrismaService } from '../../prisma/prisma.service';
import { EventEmitter2 } from '@nestjs/event-emitter';
import { devNull } from 'node:os';

@Injectable()
export class MessageService extends BaseRepository<Message> {
  client: PrismaService['message'];
  table: 'messages';
  events = [];

  auditLog = true;

  constructor(prismaService: PrismaService, eventEmitter: EventEmitter2) {
    super({
      client: prismaService.message,
      eventEmitter: eventEmitter,
    });
  }

  async findByUserId(userId: bigint) {
    return this.client.findMany({
      where: {
        userId: userId,
        deletedAt: null,
      },
    });
  }

  async findByIdAndUserId(id: number, userId: bigint) {
    return this.client.findMany({
      where: {
        userId: userId,
        id: id,
        deletedAt: null,
      },
    });
  }
}
