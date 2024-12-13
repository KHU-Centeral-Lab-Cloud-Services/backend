import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { PrismaModule } from './modules/prisma/prisma.module';
import { MongooseModule } from '@nestjs/mongoose';
import * as process from 'process';
import { AuditLogModule } from './modules/audit-log/audit-log.module';
import { AuthModule } from './modules/auth/auth.module';
import { EventEmitterModule } from '@nestjs/event-emitter';
import { AuthController } from './controllers/auth/auth.controller';
import { ConfigService } from '@nestjs/config';
import { UserModule } from './modules/user/user.module';
import { TokenModule } from './modules/token/jwt.module';
import { I18nModule } from 'nestjs-i18n';
import { UserController } from './controllers/user/user.controller';
import { RedisModule } from './modules/redis/redis.module';
import { AuthUtilService } from './modules/auth/services/auth-util.service';
import * as path from 'path';

@Module({
  imports: [
    PrismaModule,
    MongooseModule.forRoot(process.env.MONGO_DB_URI),
    AuditLogModule,
    AuthModule,
    EventEmitterModule.forRoot(),
    UserModule,
    TokenModule,
    I18nModule.forRoot({
      fallbackLanguage: 'fa',
      loaderOptions: {
        path: path.join(__dirname, '/i18n/'),
        watch: true,
      },
    }),
    RedisModule,
  ],
  controllers: [AppController, AuthController, UserController],
  providers: [AppService, ConfigService, AuthUtilService],
})
export class AppModule {}
