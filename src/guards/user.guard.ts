import { Injectable, CanActivate, ExecutionContext } from '@nestjs/common';
import { Observable } from 'rxjs';
import { Reflector } from '@nestjs/core';
import { AuthUtilService } from '../modules/auth/services/auth-util.service';

@Injectable()
export class UserGuard implements CanActivate {
  constructor(
    private reflector: Reflector,
    private readonly authUtilService: AuthUtilService,
  ) {}

  canActivate(
    context: ExecutionContext,
  ): boolean | Promise<boolean> | Observable<boolean> {
    const request = context.switchToHttp().getRequest();

    if (!request.header('authorization')) {
      throw new Error('User not authorized.');
    }

    const token = request.header('authorization').split(' ');

    if (!token) {
      return false;
    }

    if (token.length < 2) {
      return false;
    }

    return this.checkToken(context, token[1], request);
  }

  async checkToken(context: any, token: string, request: any) {
    const result = await this.authUtilService.checkToken({
      token: token,
      conditions: {
        userTypes: this.reflector.get<string[]>('types', context.getHandler()),
        privileges: this.reflector.get<string[]>(
          'privileges',
          context.getHandler(),
        ),
      },
    });

    if (!result.status) {
      return false;
    }

    request.user = result?.user;

    return true;
  }
}
