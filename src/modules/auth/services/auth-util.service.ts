import { Injectable } from '@nestjs/common';
import { RedisService } from '../../redis/redis.service';
import redisConfig from '../../../config/redis.config';
import RedisConfig from '../../../config/redis.config';
import { UserService, UserType } from '../../user/services/user.service';
import { JwtService } from '@nestjs/jwt';

@Injectable()
export class AuthUtilService {
  constructor(
    private readonly redisService: RedisService,
    private readonly userService: UserService,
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

    if (!decode || !decode?.userId) {
      return {
        status: false,
      };
    }

    const cache = await this.getCacheUserToken(inputs.token);

    if (cache) {
      if (cache === 'false') {
        throw new Error('Token is not valid (Cache).');
      }

      if (!cache.user) {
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
      const result = await this.checkUser({
        userId: decode.userId,
      });

      if (result?.user) {
        await this.cacheUserToken(inputs.token, {
          user: result.user,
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

  async checkUser(inputs: { userId: number | bigint | string }) {
    if (!inputs?.userId) {
      throw new Error('User not found.');
    }

    const user: any = await this.userService.findById(
      typeof inputs.userId === 'bigint'
        ? inputs.userId
        : BigInt(inputs.userId),
    );
    if (!user) {
      throw new Error('User not found.');
    }

    if (!user.isActive) {
      throw new Error('User is disabled. Please contact support.');
    }

    return {
      user: user,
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
