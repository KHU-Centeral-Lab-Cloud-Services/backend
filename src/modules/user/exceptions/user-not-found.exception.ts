import { BaseException } from '../../../exceptions/base.exception';

export default class UserNotFoundException extends BaseException {
  constructor(data = {}) {
    super('user.exception.not_found');
    this.data = data;
    this.sentry = false;
    this.statusCode = 400;
  }
}
