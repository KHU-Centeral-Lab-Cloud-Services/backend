import { ApiTags } from '@nestjs/swagger';
import { Body, Controller, Post, Request } from '@nestjs/common';
import { RegisterDto } from '../requests/auth/register.dto';
import { UserService } from '../modules/user/services/user.service';
import { OtpService } from '../modules/auth/services/otp.service';
import * as crypto from 'crypto';
import { DevicePlatformEnum } from '../modules/auth/enums/device-platform.enum';

@ApiTags('auth')
@Controller('auth')
export class AuthController {
  constructor(
    private readonly userService: UserService,
    private readonly otpService: OtpService,
  ) {
  }

  @Post('register')
  async register(
    @Request() req: any,
    @Body() inputs: RegisterDto,
  ): Promise<object> {
    const user = await this.userService.findByEmail(inputs.email);
    if (user) {
      throw new Error('user already exists');
    }


    const deviceInfo = {
      model: inputs?.model || req.headers['user-agent'] || 'unknown',
      platform: inputs?.platform || DevicePlatformEnum.WEB_APP,
      version: inputs?.version,
      os: inputs?.os,
      manufacturer: inputs?.manufacturer,
    };

    const otp = await this.otpService.create({
      code: Math.floor(100000 + Math.random() * 900000),
      identifier: inputs.email,
      secret: crypto.randomBytes(20).toString('hex'),
      payload: {
        ipAddress:
          req.headers['x-forwarded-for'] ||
          req.socket.remoteAddress ||
          'Unknown',
        userAgent: deviceInfo.model,
      },
    });

    //TODO: send Email
    const emailBody = `code: ${otp.code}`;

    return {
      message: 'auth.register.otp.success',
      data: {
        secret: otp.secret,
      },
    };
  }


}
