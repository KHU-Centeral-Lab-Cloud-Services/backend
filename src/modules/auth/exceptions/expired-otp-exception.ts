import { BaseException } from '../../../exceptions/base.exception';

export default class ExpireOtpException extends BaseException {
  constructor(data = {}) {
    super('auth.exception.otp_expired');
    this.data = data;
    this.sentry = false;
    this.statusCode = 400;
  }
}
