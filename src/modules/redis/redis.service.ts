import { Injectable } from '@nestjs/common';
import Redis from 'ioredis';
import * as process from 'process';

@Injectable()
export class RedisService {
  private client: Redis;

  constructor() {
    this.client = new Redis({
      host: process.env.REDIS_HOST || 'localhost',
      port: parseInt(process.env.REDIS_PORT) || 6379,
      password: process.env.REDIS_PASSWORD || 'root',
      connectTimeout: 20000,
      keepAlive: 1000,
    });
  }

  async set(key: string, value: any, ttl: number = null) {
    if (ttl) {
      return this.client.set(key, value, 'EX', ttl);
    }

    return this.client.set(key, value);
  }

  async get(key: string) {
    return this.client.get(key);
  }

  async delete(key: string) {
    return this.client.del(key);
  }

  async sadd(key: string, member: string) {
    return this.client.sadd(key, member);
  }

  async smembers(key: string) {
    return this.client.smembers(key);
  }

  async srem(key: string, member: string) {
    return this.client.srem(key, member);
  }

  async zadd(key: string, score: number, member: string) {
    return this.client.zadd(key, score, member);
  }

  async zcount(key: string, min: number | string, max: number | string) {
    return this.client.zcount(key, min, max);
  }

  async zrangebyscore(key: string, min: number | string, max: number | string) {
    return this.client.zrangebyscore(key, min, max, 'WITHSCORES');
  }

  async zrem(key: string, member: string) {
    return this.client.zrem(key, member);
  }

  async zpopmin(key: string) {
    return this.client.zpopmin(key);
  }

  async append(key: string, value: string) {
    return this.client.append(key, value);
  }

  async keys(match: string) {
    return this.client.keys(match);
  }

  async expire(key: string, ttl: number) {
    return this.client.expire(key, ttl);
  }

  async multi() {
    return this.client.multi();
  }

  getClient() {
    return this.client;
  }
}
