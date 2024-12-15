import { BaseException } from '../../../exceptions/base.exception';

export default class PasswordIncorrectException extends BaseException {
  constructor(data = {}) {
    super('user.exception.password_incorrect');
    this.data = data;
    this.sentry = false;
    this.statusCode = 400;
  }
}
