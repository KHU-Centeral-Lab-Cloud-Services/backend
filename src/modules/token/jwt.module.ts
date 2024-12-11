import { Global, Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import * as process from 'process';

@Global()
@Module({
  imports: [
    JwtModule.register({
      secret: process.env.JWT_SECRET_KEY,
    }),
  ],
  exports: [JwtModule],
})
export class TokenModule {}
