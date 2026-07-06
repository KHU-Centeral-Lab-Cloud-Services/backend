import { forwardRef, Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import configuration from '../../config/configuration';
import { UserModule } from '../user/user.module';
import { OtpService } from './services/otp.service';

@Module({
  imports: [
    ConfigModule.forRoot({
      load: [configuration],
    }),
    forwardRef(() => UserModule),
  ],
  providers: [OtpService],
  exports: [OtpService],
})
export class AuthModule {}
