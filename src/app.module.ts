import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { PrismaModule } from './modules/prisma/prisma.module';
import { MongooseModule } from '@nestjs/mongoose';
import * as process from 'process';
import { AuditLogModule } from './modules/audit-log/audit-log.module';

@Module({
  imports: [
    PrismaModule,
    MongooseModule.forRoot(process.env.MONGO_DB_URI),
    AuditLogModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
