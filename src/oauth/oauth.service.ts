import { Injectable, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { JwtService } from '@nestjs/jwt';

import { User } from '../users/user.entity';  // same path as your auth.module.ts
import { OAuthUserDto } from './dto/oauth-user.dto';

@Injectable()
export class OAuthService {
  private readonly logger = new Logger(OAuthService.name);

  constructor(
    @InjectRepository(User)
    private readonly userRepo: Repository<User>,

    private readonly jwtService: JwtService,
  ) {}

  async findOrCreateUser(oauthUser: OAuthUserDto): Promise<User> {

    // 1. Returning OAuth user — find by Auth0 ID
    let user = await this.userRepo.findOne({
      where: {
        provider:   oauthUser.provider,
        providerId: oauthUser.providerId,
      },
    });
    if (user) {
      this.logger.log(`OAuth login — found existing user: ${user.email}`);
      return user;
    }

    // 2. User registered locally before — link Auth0 to their account
    if (oauthUser.email) {
      user = await this.userRepo.findOne({
        where: { email: oauthUser.email },
      });
      if (user) {
        this.logger.log(`OAuth login — linking Auth0 to local account: ${user.email}`);
        user.provider    = oauthUser.provider;
        user.providerId  = oauthUser.providerId;
        user.picture     = oauthUser.picture    ?? user.picture;
        user.displayName = oauthUser.displayName ?? user.displayName;
        return this.userRepo.save(user);
      }
    }

    // 3. Brand new user — create from Auth0 profile
    this.logger.log(`OAuth login — creating new user: ${oauthUser.email}`);
    const newUser = this.userRepo.create({
      email:       oauthUser.email,
      name:        oauthUser.name,
      displayName: oauthUser.displayName,
      picture:     oauthUser.picture,
      provider:    oauthUser.provider,
      providerId:  oauthUser.providerId,
      role:        oauthUser.role,        // 'user'
      password:    null,                  // no password for OAuth users
      isVerified:  oauthUser.emailVerified,
    });

    return this.userRepo.save(newUser);
  }

  /**
   * Issues JWT with { sub, email, role } — identical to your existing
   * local auth token. Every existing guard works with this token.
   */
  issueToken(user: User): { access_token: string } {
    const payload = {
      sub:   user.id,      // number — matches JwtStrategy
      email: user.email,   // matches JwtStrategy
      role:  user.role,    // matches JwtStrategy
    };

    return { access_token: this.jwtService.sign(payload) };
  }
}
