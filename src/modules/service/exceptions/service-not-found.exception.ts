import { BaseException } from '../../../exceptions/base.exception';

export default class ServiceNotFoundException extends BaseException {
  constructor(data = {}) {
    super('service.exception.not_found');
    this.data = data;
    this.sentry = false;
    this.statusCode = 400;
  }
}