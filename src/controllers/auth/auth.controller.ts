import { ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { Body, Controller, Post, Request } from '@nestjs/common';
import { RegisterDto } from '../../requests/auth/register.dto';
import { UserService } from '../../modules/user/services/user.service';
import { OtpService } from '../../modules/auth/services/otp.service';
import * as crypto from 'crypto';
import { DevicePlatformEnum } from '../../modules/auth/enum/device-platform.enum';
import { VerifyDto } from '../../requests/auth/verift.dto';
import authConfig from '../../config/auth.config';
import { UserTypeEnum } from '../../modules/user/enums/user-type.enum';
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
import { LoginDto } from '../../requests/auth/login.dto';
import { CustomerTypeEnum, externalCustomerTypeEnum } from 'src/modules/auth/enum/customer-type-enum';
import { AuthGroupService } from 'src/modules/auth/services/auth-group.service';
import { customerProfileService } from 'src/modules/auth/services/profile.service';
import { WalletService } from 'src/modules/payment/services/wallet.service';
import UserExistsException from 'src/modules/user/exceptions/user-exists.exception';
import NameRequiredException from 'src/modules/user/exceptions/name-required.exception';

@ApiTags('auth')
@Throttle(ThrottlerConfig.throttlers.public)
@Controller('auth')
export class AuthController {
  constructor(
    private readonly userService: UserService,
    private readonly otpService: OtpService,
    private readonly jwtService: JwtService,
    private readonly emailService: EmailService,
    private readonly authGroupService: AuthGroupService,
    private readonly customerProfileService: customerProfileService,
    private readonly walletService: WalletService,
  ) {}

  @ApiOperation({ summary: 'Login' })
  @ApiResponse({ status: 200, description: 'Login' })
  @Post('login')
  async login(
    @Request() req: any,
    @Body() inputs: LoginDto,
    @I18n() i18n: I18nContext,
  ): Promise<object> {
    const user = await this.userService.findByEmail(inputs.email);

    // const deviceInfo = {
    //   model: inputs?.model || req.headers['user-agent'] || 'unknown',
    //   platform: inputs?.platform || DevicePlatformEnum.WEB_APP,
    //   version: inputs?.version,
    //   os: inputs?.os,
    //   manufacturer: inputs?.manufacturer,
    // };

    if (user && user.password) {
      if (await bcrypt.compare(inputs.password, user.password)) {
        const token = await this.generateJWTToken(user);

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

    // const oldOtp = await this.otpService.findByIdentifier(inputs.email);

    // if (oldOtp) {
    //   if (
    //     Math.floor(
    //       (new Date().getTime() - new Date(oldOtp.createdAt).getTime()) / 1000,
    //     ) > authConfig.otp.expire_time
    //   ) {
    //     await this.otpService.delete(oldOtp.id);
    //   } else {
    //     return {
    //       message: i18n.t('auth.login.otp.success'),
    //       data: {
    //         secret: oldOtp.secret,
    //         newUser: !user,
    //       },
    //     };
    //   }
    // }

    // const otp = await this.otpService.create({
    //   code: Math.floor(100000 + Math.random() * 900000),
    //   secret: crypto.randomBytes(20).toString('hex'),
    //   payload: {
    //     ipAddress:
    //       req.headers['x-forwarded-for'] ||
    //       req.socket.remoteAddress ||
    //       'Unknown',
    //   },
    //   identifier: inputs.email,
    // });

    // const emailBody = await renderFile(
    //   join(global.__basedir, 'views', 'otp-code-email.view.ejs'), {
    //     otp: otp.code,
    //   },
    // );
    // await this.emailService.sendEmail(
    //   inputs.email,
    //   'otp code verification',
    //   emailBody,
    // );
  }

  // @Post('verify')
  // @ApiOperation({ summary: 'Verify OTP code' })
  // @ApiResponse({ status: 200, description: 'token' })
  // async verify(
  //   @Request() req: any,
  //   @Body() inputs: VerifyDto,
  //   @I18n() i18n: I18nContext,
  // ): Promise<object> {
  //   const otp = await this.otpService.findByIdentifier(inputs.identifier);

  //   let user,
  //     token = null;

  //   if (!otp) {
  //     throw new InvalidOtpException();
  //   }

  //   const deviceInfo = {
  //     model: inputs?.model || req.headers['user-agent'] || 'unknown',
  //     platform: inputs?.platform || DevicePlatformEnum.WEB_APP,
  //     version: inputs?.version,
  //     os: inputs?.os,
  //     manufacturer: inputs?.manufacturer,
  //   };
  //   if (
  //     Math.floor(
  //       (new Date().getTime() - new Date(otp.createdAt).getTime()) / 1000,
  //     ) < authConfig.otp.expire_time
  //   ) {
  //     if (otp.code === inputs.code && otp.secret === inputs.secret) {
  //       user = await this.userService.findByEmail(inputs.identifier);

  //       if (!user) {
  //         user = await this.userService.create({
  //           email: inputs.identifier,
  //           type: UserTypeEnum.USER,
  //           verifiedAt: inputs.identifier.includes('@khu.ac.ir')
  //             ? new Date()
  //             : null,
  //         });
  //       }
  //       token = await this.generateJWTToken(user);
  //       await this.otpService.delete(otp.id);
  //     } else {
  //       throw new IncorrectOtpException();
  //     }
  //   } else {
  //     await this.otpService.delete(otp.id);
  //     throw new ExpireOtpException();
  //   }

  //   return {
  //     message: i18n.t('auth.verify.success'),
  //     data: {
  //       token: token,
  //     },
  //   };
  // }

  @Post('register')
  async register(@Body() inputs: RegisterDto, @I18n() i18n: I18nContext): Promise<object> {

    const formerUser = await this.userService.findByEmail(inputs.email);
    const formerUserCode = await this.userService.findByNationalCode(inputs.nationalId);
    if (formerUser || formerUserCode) {
      throw new UserExistsException();
    }
    const createUserData = {
      email: inputs.email,
      password: await bcrypt.hash(inputs.password, 12),
      nationalCode: inputs.nationalId,
      phoneNumber: '',
      firstName: '',
      lastName: '',
      isActive: true,
      isStaff: false,
      isSuperuser: false,
      dateJoined: new Date(),
      verifiedAt: null,
    }
    const profileData = {
      customerType: inputs.customerType,
      externalType: inputs.externalCustomerType,
    }
    if (inputs.customerType === CustomerTypeEnum.STUDENT) {
      createUserData.firstName = inputs.studentFirstName;
      createUserData.lastName = inputs.studentLastName;
      profileData['uniName'] = '';
      profileData['studentId'] = inputs.studentId;
    } else if (inputs.customerType === CustomerTypeEnum.PROFESSOR) {
      createUserData.firstName = inputs.professorFirstName;
      createUserData.lastName = inputs.professorLastName;
      profileData['professorId'] = inputs.professorId;
    } else if (inputs.customerType === CustomerTypeEnum.EXTERNAL) {
      if (inputs.externalCustomerType === externalCustomerTypeEnum.REAL) {  
        createUserData.firstName = inputs.realExternalFirstName;
        createUserData.lastName = inputs.realExternalLastName;
      } else if (inputs.externalCustomerType === externalCustomerTypeEnum.LEGAL) {
        createUserData.firstName = inputs.legalExternalPersonName;
        createUserData.lastName = inputs.legalExternalPersonName;
        createUserData.phoneNumber = inputs.legalExternalPhoneNumber;
        profileData['organName'] = inputs.legalExternalName;
        profileData['organNationalId'] = inputs.legalExternalId;
      }
    }
    // createUserData['createdAt'] = new Date();
    if (!createUserData.firstName || !createUserData.lastName) {
      throw new NameRequiredException();
    }
    const user = await this.userService.create(createUserData);

    profileData['userId'] = user.id
    const authGroup = await this.authGroupService.findByName('customer');
    if (!authGroup) {
      await this.authGroupService.create({
        name: 'customer',
      });
    }


    const profile = await this.customerProfileService.create(profileData);
    await this.walletService.create({
      balance: 0,
      customerProfileId: profile.id,
    })
    const token = await this.generateJWTToken(user);
    console.log(token);
    console.log(profile);
    return {
      message: i18n.t('auth.register.success'),
      data: { token: token },
    };
  }

  async generateJWTToken(user: any) {
    const id = user.id.toString()
    const uuid = slugify(id, '_');
    return this.jwtService.sign({
      userId: uuid,
    });
  }
}
