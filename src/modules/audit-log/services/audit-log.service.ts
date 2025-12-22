import { Injectable } from '@nestjs/common';
import { InjectConnection } from '@nestjs/mongoose';
import { Connection } from 'mongoose';
import * as process from 'process';
import { InsertOneResult } from 'mongodb';

@Injectable()
export class AuditLogService {
  constructor(@InjectConnection() private connection: Connection) {
  }

  async create(inputs: {
    collection: string;
    data: {
      userId?: number;
      itemId: number;
      action: string;
      snapshot?: object;
    };
  }): Promise<InsertOneResult> {
    return this.connection
      .useDb(process.env.MONGO_DB_DATABASE || 'cloud_services')
      .collection(inputs.collection)
      .insertOne({
        ...inputs.data,
        createdAt: new Date(),
      });
  }
}
