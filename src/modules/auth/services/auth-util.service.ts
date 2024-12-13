import { Injectable } from '@nestjs/common';
import { RedisService } from '../../redis/redis.service';
import redisConfig from '../../../config/redis.config';
import RedisConfig from '../../../config/redis.config';
import { UserService, UserType } from '../../user/services/user.service';
import { UserTypeEnum } from '../../user/enums/user-type.enum';
import { JwtService } from '@nestjs/jwt';
import { DeviceService } from './device.service';

@Injectable()
export class AuthUtilService {
  constructor(
    private readonly redisService: RedisService,
    private readonly userService: UserService,
    private readonly deviceService: DeviceService,
    private readonly jwtService: JwtService,
  ) {}

  async checkToken(inputs: {
    token: string;
    conditions: {
      userTypes: string[];
      privileges: string[];
    };
  }) {
    const decode: any = this.jwtService.decode(inputs.token);

    if (!decode && !decode?.userId && !decode?.deviceId) {
      return {
        status: false,
      };
    }

    const cache = await this.getCacheUserToken(inputs.token);

    if (cache) {
      if (cache === 'false') {
        throw new Error('Token is not valid (Cache).');
      }

      if (!cache.user || !cache.device) {
        throw new Error('Cache is not valid.');
      }

      if (
        await this.checkUserPrivilege(inputs.conditions, {
          user: cache.user,
        })
      ) {
        return {
          status: true,
          user: cache.user,
        };
      }
    }

    try {
      const result = await this.checkUserAndDevice({
        userId: decode.userId,
        deviceId: decode.deviceId,
      });

      if (result?.user && result?.device) {
        await this.cacheUserToken(inputs.token, {
          user: result.user,
          device: result.device,
        });
        await this.addToUserTokenSet(decode.userId, inputs.token);

        if (
          await this.checkUserPrivilege(inputs.conditions, {
            user: result.user,
          })
        ) {
          return {
            status: true,
            user: result.user,
          };
        }
      }
    } catch (e) {
      await this.cacheUserToken(inputs.token, 'false');
      await this.addToUserTokenSet(decode.userId, inputs.token);
      throw e;
    }

    return {
      status: false,
    };
  }

  async checkUserAndDevice(inputs: { userId: number; deviceId: number }) {
    if (!inputs?.userId) {
      throw new Error('User not found.');
    }

    const user: any = await this.userService.findById(inputs.userId);
    if (!user) {
      throw new Error('User not found.');
    }

    if (user.disabledAt) {
      throw new Error('User is disabled..');
    }

    if (!inputs?.deviceId) {
      throw new Error('Device not found.');
    }

    const device = await this.deviceService.findById(inputs.deviceId);
    if (!device) {
      throw new Error('Device not authorized.');
    }

    if (user.disabledAt) {
      throw new Error('User is disabled. Please contact support.');
    }

    return {
      user: user,
      device: device,
    };
  }

  async checkUserPrivilege(
    conditions: {
      userTypes: string[];
      privileges: string[];
    },
    inputs: {
      user: UserType;
    },
  ) {
    if (inputs.user.type === UserTypeEnum.SUPER_USER) {
      return true;
    }

    const types = conditions.userTypes;

    if (types && !types.includes(inputs.user.type)) {
      throw new Error();
    }

    return true;
  }

  async cacheUserToken(token: string, inputs: any) {
    return await this.redisService.set(
      redisConfig.auth.token.key(token),
      JSON.stringify(inputs),
      redisConfig.auth.token.ttl,
    );
  }

  async addToUserTokenSet(id: number, token: string) {
    await this.redisService.sadd(redisConfig.user.token.key(id), token);

    await this.redisService.expire(
      redisConfig.user.token.key(id),
      redisConfig.user.token.ttl,
    );
  }

  async removeUserTokens(id: number) {
    const userTokens = await this.redisService.smembers(
      RedisConfig.user.token.key(id),
    );
    for (const userToken of userTokens) {
      await this.redisService.delete(RedisConfig.auth.token.key(userToken));
      await this.redisService.srem(RedisConfig.user.token.key(id), userToken);
    }
  }

  async getCacheUserToken(token: string) {
    return JSON.parse(
      await this.redisService.get(redisConfig.auth.token.key(token)),
    );
  }
}
