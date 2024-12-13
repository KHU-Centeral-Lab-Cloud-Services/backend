import { Body, Controller, Put, Request, UseGuards } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { UserService } from '../../modules/user/services/user.service';
import { I18n, I18nContext } from 'nestjs-i18n';
import { CompleteSignUp } from '../../requests/user/complete-sign-up';
import * as bcrypt from 'bcrypt';
import * as process from 'process';
import { UserGuard } from '../../guards/user.guard';

@UseGuards(UserGuard)
@ApiTags('user')
@Controller('user')
export class UserController {
  constructor(private readonly userService: UserService) {}

  @Put('complete-signUp')
  async completeSignUp(
    @Request() req,
    @Body() inputs: CompleteSignUp,
    @I18n() i18n: I18nContext,
  ): Promise<object> {
    console.log(req);
    console.log(req.user);
    const user = await this.userService.findById(req.user.id);
    if (!user) {
      throw Error('user Not found');
    }
    if (inputs.password) {
      if (inputs.password !== inputs.confirmPassword) {
        throw new Error('password confirm not true');
      } else {
        inputs.password = await bcrypt.hash(
          inputs.password,
          parseInt(process.env.SALT_OR_ROUND),
        );
        delete inputs.confirmPassword;
      }
    }
    const result = await this.userService.update(user.id, inputs);

    return {
      message: i18n.t('user.update.success'),
      data: result,
    };
  }
}
