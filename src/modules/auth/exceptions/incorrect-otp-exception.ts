import { BaseException } from '../../../exceptions/base.exception';

export default class IncorrectOtpException extends BaseException {
  constructor(data = {}) {
    super('auth.exception.otp_incorrect');
    this.data = data;
    this.sentry = false;
    this.statusCode = 400;
  }
}
