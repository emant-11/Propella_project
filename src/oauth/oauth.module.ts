import { Module } from '@nestjs/common';
import { PassportModule } from '@nestjs/passport';
import { JwtModule } from '@nestjs/jwt';
import { TypeOrmModule } from '@nestjs/typeorm';

import { OAuthController } from './oauth.controller';
import { OAuthService }    from './oauth.service';
import { Auth0Strategy }   from './strategies/auth0.strategy';
import { User }            from '../users/user.entity'; // same path as auth.module.ts

@Module({
  imports: [
    // session: true required by passport-auth0
    PassportModule.register({ session: true }),

    // Same secret + expiry as your existing auth.module.ts
    // ConfigModule is already global — process.env is available here
    JwtModule.register({
      secret:      process.env.JWT_SECRET || 'my_super_secret_key_12345',
      signOptions: { expiresIn: '7d' },
    }),

    TypeOrmModule.forFeature([User]),
  ],
  controllers: [OAuthController],
  providers:   [OAuthService, Auth0Strategy],
  exports:     [OAuthService],
})
export class OAuthModule {}
