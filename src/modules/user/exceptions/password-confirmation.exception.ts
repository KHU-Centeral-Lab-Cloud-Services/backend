import { BaseException } from '../../../exceptions/base.exception';

export default class PasswordConfirmationException extends BaseException {
  constructor(data = {}) {
    super('user.exception.password_confirmation');
    this.data = data;
    this.sentry = false;
    this.statusCode = 400;
  }
}
