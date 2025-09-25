import { Injectable } from '@nestjs/common';
import { BaseRepository } from '../../base/services/base-repository';
import { payment } from '@prisma/client';
import { PrismaService } from '../../prisma/prisma.service';
import { EventEmitter2 } from '@nestjs/event-emitter';
import { PaymentItemTypeEnum } from '../enums/payment-item-type-enum';

@Injectable()
export class PaymentService extends BaseRepository<payment> {
  client: PrismaService['payment'];
  table = 'payment';

  events = [];

  auditLog = true;

  constructor(
    prismaService: PrismaService,
    eventEmitter: EventEmitter2,
  ) {
    super({
      client: prismaService.payment,
      eventEmitter: eventEmitter,
    });
  }

  async findByItemTypeAndItemId(
    itemType: PaymentItemTypeEnum,
    itemId: number,
  ): Promise<payment> {
    return this.client.findFirst({
      where: {
        deletedAt: null,
        itemType: itemType,
        itemId: itemId,
      },
    });
  }
}
