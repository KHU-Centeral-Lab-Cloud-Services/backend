import { BaseException } from '../../../exceptions/base.exception';

export default class NameRequiredException extends BaseException {
  constructor(data = {}) {
    super('user.exception.name_required');
    this.data = data;
    this.sentry = false;
    this.statusCode = 400;
  }
}
