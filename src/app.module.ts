import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { PrismaModule } from './modules/prisma/prisma.module';
import { MongooseModule } from '@nestjs/mongoose';
import * as process from 'process';
import { AuditLogModule } from './modules/audit-log/audit-log.module';
import { AuthModule } from './modules/auth/auth.module';
import { EventEmitterModule } from '@nestjs/event-emitter';
import { AuthController } from './controllers/auth.controller';
import { ConfigService } from '@nestjs/config';
import { UserModule } from './modules/user/user.module';
import { TokenModule } from './modules/token/jwt.module';

@Module({
  imports: [
    PrismaModule,
    MongooseModule.forRoot(process.env.MONGO_DB_URI),
    AuditLogModule,
    AuthModule,
    EventEmitterModule.forRoot(),
    UserModule,
    TokenModule,
  ],
  controllers: [AppController, AuthController],
  providers: [AppService, ConfigService],
})
export class AppModule {}
