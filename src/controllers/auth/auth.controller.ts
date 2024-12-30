import { ApiTags } from '@nestjs/swagger';
import { Body, Controller, Post, Request } from '@nestjs/common';
import { RegisterDto } from '../../requests/auth/register.dto';
import { UserService } from '../../modules/user/services/user.service';
import { OtpService } from '../../modules/auth/services/otp.service';
import * as crypto from 'crypto';
import { DevicePlatformEnum } from '../../modules/auth/enum/device-platform.enum';
import { VerifyDto } from '../../requests/auth/verift.dto';
import authConfig from '../../config/auth.config';
import { UserTypeEnum } from '../../modules/user/enums/user-type.enum';
import { DeviceService } from '../../modules/auth/services/device.service';
import slugify from 'slugify';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';
import { I18n, I18nContext } from 'nestjs-i18n';
import PasswordIncorrectException from '../../modules/user/exceptions/password-incorrect.exception';
import UserNotFoundException from '../../modules/user/exceptions/user-not-found.exception';
import InvalidOtpException from '../../modules/auth/exceptions/invalid-otp-exception';
import IncorrectOtpException from '../../modules/auth/exceptions/incorrect-otp-exception';
import ExpireOtpException from '../../modules/auth/exceptions/expired-otp-exception';
import { Throttle } from '@nestjs/throttler';
import ThrottlerConfig from '../../config/throttler.config';
import { renderFile } from 'ejs';
import { join } from 'path';
import { EmailService } from '../../modules/email/services/email.service';



@ApiTags('auth')
@Throttle(ThrottlerConfig.throttlers.public)
@Controller('auth')
export class AuthController {
  constructor(
    private readonly userService: UserService,
    private readonly otpService: OtpService,
    private readonly deviceService: DeviceService,
    private readonly jwtService: JwtService,
    private readonly emailService: EmailService,
  ) {}

  @Post('login')
  async login(
    @Request() req: any,
    @Body() inputs: RegisterDto,
    @I18n() i18n: I18nContext,
  ): Promise<object> {
    const user = await this.userService.findByEmail(inputs.email);

    const deviceInfo = {
      model: inputs?.model || req.headers['user-agent'] || 'unknown',
      platform: inputs?.platform || DevicePlatformEnum.WEB_APP,
      version: inputs?.version,
      os: inputs?.os,
      manufacturer: inputs?.manufacturer,
    };

    if (inputs.password) {
      if (user && user.password) {
        if (await bcrypt.compare(inputs.password, user.password)) {
          const token = await this.generateJWTToken(user, deviceInfo);

          return {
            message: i18n.t('auth.login.password.success'),
            data: {
              token: token,
            },
          };
        } else {
          throw new PasswordIncorrectException();
        }
      } else {
        throw new UserNotFoundException();
      }
    }

    const oldOtp = await this.otpService.findByIdentifier(inputs.email);

    if (oldOtp) {
      if (
        Math.floor(
          (new Date().getTime() - new Date(oldOtp.createdAt).getTime()) / 1000,
        ) > authConfig.otp.expire_time
      ) {
        await this.otpService.delete(oldOtp.id);
      } else {
        return {
          message: i18n.t('auth.login.otp.success'),
          data: {
            secret: oldOtp.secret,
            newUser: !user,
          },
        };
      }
    }

    const otp = await this.otpService.create({
      code: Math.floor(100000 + Math.random() * 900000),
      secret: crypto.randomBytes(20).toString('hex'),
      payload: {
        ipAddress:
          req.headers['x-forwarded-for'] ||
          req.socket.remoteAddress ||
          'Unknown',
        userAgent: deviceInfo.model,
      },
      identifier: inputs.email,
    });


    //TODO: send Email

    // const emailBody = await renderFile(
    //   join(global.__basedir, 'views', 'otp.code.email.verification.ejs'),
    //   {
    //     firstName: user ? user.firstName : otp.identifier,
    //     email: otp.identifier,
    //     code: otp.code,
    //     ipAddress: otp.payload['ipAddress'],
    //     userAgent: otp.payload['userAgent'],
    //     createdAt: otp.createdAt,
    //     logo: ClinicConfig.logo,
    //   },
    // );
    const emailBody = await renderFile(
      join(global.__basedir, 'views', 'otp-code-email.view.ejs'), {
        otp: otp.code,
      },
    );
    await this.emailService.sendEmail(
      inputs.email,
      'otp code verification',
      emailBody,
    );

    return {
      message: i18n.t('auth.login.otp.success'),
      data: {
        secret: otp.secret,
      },
    };
  }

  @Post('verify')
  async verify(
    @Request() req: any,
    @Body() inputs: VerifyDto,
    @I18n() i18n: I18nContext,
  ): Promise<object> {
    const otp = await this.otpService.findByIdentifier(inputs.identifier);

    let user,
      token = null;

    if (!otp) {
      throw new InvalidOtpException();
    }

    const deviceInfo = {
      model: inputs?.model || req.headers['user-agent'] || 'unknown',
      platform: inputs?.platform || DevicePlatformEnum.WEB_APP,
      version: inputs?.version,
      os: inputs?.os,
      manufacturer: inputs?.manufacturer,
    };
    if (
      Math.floor(
        (new Date().getTime() - new Date(otp.createdAt).getTime()) / 1000,
      ) < authConfig.otp.expire_time
    ) {
      if (otp.code === inputs.code && otp.secret === inputs.secret) {
        user = await this.userService.findByEmail(inputs.identifier);

        if (!user) {
          user = await this.userService.create({
            email: inputs.identifier,
            type: UserTypeEnum.USER,
          });
        }
        token = await this.generateJWTToken(user, deviceInfo);
        await this.otpService.delete(otp.id);
      } else {
        throw new IncorrectOtpException();
      }
    } else {
      await this.otpService.delete(otp.id);
      throw new ExpireOtpException();
    }

    return {
      message: i18n.t('auth.verify.success'),
      data: {
        token: token,
      },
    };
  }

  async generateJWTToken(
    user: any,
    deviceInfo: {
      model: string;
      platform: DevicePlatformEnum;
      version: string;
      os: string;
      manufacturer: string;
    },
  ) {
    const uuid = slugify(
      `${user.id}_${deviceInfo.model}_${deviceInfo.platform}`,
      '_',
    );

    let device = await this.deviceService.findWithUUID(uuid);

    if (!device) {
      device = await this.deviceService.create({
        userId: user.id,
        uuid: uuid,
        model: deviceInfo.model,
        platform: deviceInfo.platform,
        version: deviceInfo.version,
        os: deviceInfo.os,
        manufacturer: deviceInfo.manufacturer,
        lastLoginAt: new Date(),
      });
    } else {
      device = await this.deviceService.update(device.id, {
        lastLoginAt: new Date(),
        deletedAt: null,
      });
    }

    return this.jwtService.sign({
      userId: user.id,
      deviceId: device.id,
    });
  }
}
