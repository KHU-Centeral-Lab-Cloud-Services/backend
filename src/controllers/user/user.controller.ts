import { Body, Controller, Put, Get, Request, UseGuards } from '@nestjs/common';
import { ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { UserService } from '../../modules/user/services/user.service';
import { I18n, I18nContext } from 'nestjs-i18n';
import { CompleteSignUp } from '../../requests/user/complete-sign-up';
import * as bcrypt from 'bcrypt';
import * as process from 'process';
import { UserGuard } from '../../guards/user.guard';
import UserNotFoundException from '../../modules/user/exceptions/user-not-found.exception';
import PasswordConfirmationException from '../../modules/user/exceptions/password-confirmation.exception';
import { Throttle } from '@nestjs/throttler';
import ThrottlerConfig from '../../config/throttler.config';
import { UpdateUserInfoDto } from '../../requests/user/update-user-info.dto';

@UseGuards(UserGuard)
@ApiTags('user')
@Throttle(ThrottlerConfig.throttlers.public)
@Controller('user')
export class UserController {
  constructor(private readonly userService: UserService) {
  }

  @ApiOperation({ summary: 'complete user signup & set password.' })
  @ApiResponse({
    status: 200,
    description: 'Successfully completed user signup',
  })
  @ApiResponse({ status: 404, description: 'User not found' })
  @Put('complete-signUp')
  async completeSignUp(
    @Request() req,
    @Body() inputs: CompleteSignUp,
    @I18n() i18n: I18nContext,
  ): Promise<object> {
    const user = await this.userService.findById(req.user.id);
    if (!user) {
      throw new UserNotFoundException();
    }
    if (inputs.password) {
      if (inputs.password !== inputs.confirmPassword) {
        throw new PasswordConfirmationException();
      } else {
        inputs.password = await bcrypt.hash(
          inputs.password,
          parseInt(process.env.SALT_OR_ROUND),
        );
        delete inputs.confirmPassword;
      }
    }
    const result = await this.userService.update(user.id, inputs);
    delete result['password'];

    return {
      message: i18n.t('user.update.success'),
      data: result,
    };
  }

  @ApiOperation({ summary: 'Update user' })
  @ApiResponse({ status: 200, description: 'Successfully updated user signup' })
  @ApiResponse({ status: 404, description: 'User not found' })
  @Put('update')
  async update(
    @Request() req,
    @Body() inputs: UpdateUserInfoDto,
    @I18n() i18n: I18nContext,
  ): Promise<object> {
    const user = await this.userService.findById(req.user.id);
    if (!user) {
      throw new UserNotFoundException();
    }
    const result = await this.userService.update(user.id, inputs);
    delete result['password'];

    return {
      message: i18n.t('user.update.success'),
      data: result,
    };
  }

  @ApiOperation({ summary: 'Get current user' })
  @ApiResponse({ status: 200, description: 'Get current user' })
  @ApiResponse({ status: 404, description: 'User not found' })
  @Get('')
  async get(
    @Request() req,
    @I18n() i18n: I18nContext,
  ): Promise<object> {
    const user = await this.userService.findById(req?.user?.id);
    if (!user) {
      throw new UserNotFoundException();
    }
    delete user['password'];
    return {
      message: i18n.t('user.show.success'),
      data: user,
    };
  }
}
