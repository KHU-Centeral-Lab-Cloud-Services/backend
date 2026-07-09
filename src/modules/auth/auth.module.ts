import { forwardRef, Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import configuration from '../../config/configuration';
import { UserModule } from '../user/user.module';
import { OtpService } from './services/otp.service';
import { AuthGroupService } from './services/auth-group.service';
import { customerProfileService } from './services/profile.service';

@Module({
  imports: [
    ConfigModule.forRoot({
      load: [configuration],
    }),
    forwardRef(() => UserModule),
  ],
  providers: [OtpService, AuthGroupService, customerProfileService],
  exports: [OtpService, AuthGroupService, customerProfileService],
})
export class AuthModule {}
