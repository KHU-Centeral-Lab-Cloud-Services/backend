import { EventEmitter2 } from '@nestjs/event-emitter';

export class BaseRepository<T extends Object> {
  readonly table: string;
  protected readonly includes: any = {};

  readonly events: string[];
  readonly createdEvent: any;
  readonly updatedEvent: any;
  readonly deletedEvent: any;

  protected eventEmitter?: EventEmitter2;
  protected client: any;

  protected hiddenItems = [];

  protected forceIncludeOnIndex: boolean = true;

  constructor(inputs: {
    eventEmitter?: EventEmitter2;
    client: any;
  }) {
    this.eventEmitter = inputs.eventEmitter;
    this.client = inputs.client;
  }

  async create(
    inputs: any,
    options?: {
      actionBy?: number;
    },
  ): Promise<T> {
    const result = await this.client.create({
      data: inputs,
    });

    for (const hiddenItem of this.hiddenItems) {
      if (inputs[hiddenItem]) {
        inputs[hiddenItem] = '*****';
      }
    }

    if (this.events.includes('created')) {
      await this.eventEmitter.emitAsync(
        `${this.table}.created`,
        new this.createdEvent(result.id, inputs),
      );
    }


    return result;
  }

  async update(
    id: number,
    data: any,
    options?: {
      actionBy?: number;
    },
  ): Promise<T> {
    const result = await this.client.update({
      where: {
        id: id,
      },
      data: data,
    });

    for (const hiddenItem of this.hiddenItems) {
      if (data[hiddenItem]) {
        data[hiddenItem] = '*****';
      }
    }

    if (this.events.includes('updated')) {
      await this.eventEmitter.emitAsync(
        `${this.table}.updated`,
        new this.updatedEvent(id, data),
      );
    }


    return result;
  }

  async index(filters, sorts, pagination, includes = {}): Promise<T[]> {
    return this.client.findMany({
      where: filters,
      orderBy: sorts,
      skip: (pagination.page - 1) * pagination.perPage,
      take: pagination.perPage,
      include:
        Object.keys(includes ?? {}).length === 0 && this.forceIncludeOnIndex
          ? this.includes
          : includes,
    });
  }

  async findById(id: number, includes = null): Promise<T> {
    return this.client.findFirst({
      where: {
        AND: {
          id: id,
          deletedAt: null,
        },
      },
      include: includes || this.includes,
    });
  }

  async delete(
    id: number,
    options?: {
      actionBy?: number;
      forceDelete?: boolean;
    },
  ): Promise<T> {
    let result: null;

    if (options?.forceDelete) {
      result = await this.client.delete({
        where: {
          id: id,
        },
      });
    } else {
      result = await this.client.update({
        where: {
          id: id,
        },
        data: {
          deletedAt: new Date(),
        },
      });
    }

    if (this.events.includes('deleted')) {
      await this.eventEmitter.emitAsync(
        `${this.table}.deleted`,
        new this.deletedEvent(id, result),
      );
    }


    return result;
  }

  exclude(inputs: { item: any; keys: string[] }): any {
    for (const key of inputs.keys) {
      delete inputs.item[key];
    }

    return inputs.item;
  }
}
