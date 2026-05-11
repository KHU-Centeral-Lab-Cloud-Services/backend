import { Module } from '@nestjs/common';
import { MessageService } from './services/message.service';
import { MessageController } from '../../controllers/message/message.controller';
import { AuthModule } from '../auth/auth.module';
import { AuthUtilService } from '../auth/services/auth-util.service';
import { RedisService } from '../redis/redis.service';
import { RedisModule } from '../redis/redis.module';
import { UserModule } from '../user/user.module';
import { UserService } from '../user/services/user.service';

@Module({
  imports: [AuthModule, RedisModule, UserModule],
  providers: [MessageService, AuthUtilService, RedisService, UserService],
  controllers: [MessageController],
})
export class MessageModule {}
