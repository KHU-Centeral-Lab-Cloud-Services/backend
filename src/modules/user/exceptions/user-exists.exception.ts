import { BaseException } from '../../../exceptions/base.exception';

export default class UserExistsException extends BaseException {
  constructor(data = {}) {
    super('user.exception.already_exists');
    this.data = data;
    this.sentry = false;
    this.statusCode = 400;
  }
}
