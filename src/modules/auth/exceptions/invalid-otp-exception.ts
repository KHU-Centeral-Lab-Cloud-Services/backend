import { BaseException } from '../../../exceptions/base.exception';

export default class InvalidOtpException extends BaseException {
  constructor(data = {}) {
    super('auth.exception.otp_invalid');
    this.data = data;
    this.sentry = false;
    this.statusCode = 400;
  }
}
