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
import { ThrottlerModule } from '@nestjs/throttler';
import ThrottlerConfig from './config/throttler.config';
import { ThrottlerStorageRedisService } from 'nestjs-throttler-storage-redis';
import { RedisService } from './modules/redis/redis.service';
import { EmailModule } from './modules/email/email.module';
import { ServiceAdminController } from './controllers/service/service.admin.controller';
import { ServiceService } from './modules/service/services/service.service';
import { ServiceModule } from './modules/service/service.module';
import { ServiceController } from './controllers/service/service.controller';
import { PurchaseController } from './controllers/purchase/purchase.controller';
import { PurchaseModule } from './modules/purchase/purchase.module';
import { PaymentModule } from './modules/payment/payment.module';
import { PaymentAdminController } from './controllers/payment/payment.admin.controller';

@Module({
  imports: [
    ThrottlerModule.forRoot({
      throttlers: ThrottlerConfig.throttlers.default,
      storage: new ThrottlerStorageRedisService(new RedisService().getClient()),
    }),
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
    EmailModule,
    ServiceModule,
    PurchaseModule,
    PaymentModule,
  ],
  controllers: [AppController, AuthController, UserController, ServiceAdminController, ServiceController, PurchaseController, PaymentAdminController],
  providers: [AppService, ConfigService, AuthUtilService, ServiceService],
})
export class AppModule {}
