import { Injectable, Logger } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { Strategy } from 'passport-auth0';
import { getAuth0Config } from '../config/auth0.config';
import { OAuthUserDto } from '../dto/oauth-user.dto';

@Injectable()
export class Auth0Strategy extends PassportStrategy(Strategy, 'auth0') {
  private readonly logger = new Logger(Auth0Strategy.name);

  constructor() {
    const config = getAuth0Config();

    super({
      domain:       config.domain,
      clientID:     config.clientID,
      clientSecret: config.clientSecret,
      callbackURL:  config.callbackURL,
      scope:        'openid email profile',
    } as any);
  }

  /**
   * Passport calls this after Auth0 confirms the user.
   *
   * accessToken  — Auth0 access token (we don't use it — we issue our own JWT)
   * refreshToken — for refreshing Auth0 tokens (not needed now)
   * extraParams  — contains id_token
   * profile      — normalized Auth0 user profile
   */
  async validate(
    accessToken: string,
    refreshToken: string,
    extraParams: any,
    profile: any,
    done: Function,
  ): Promise<void> {
    try {
      const oauthUser: OAuthUserDto = {
        provider:      'auth0',
        providerId:    profile.id,
        email:         profile.emails?.[0]?.value ?? '',
        name:          profile.displayName        ?? profile.emails?.[0]?.value ?? '',
        displayName:   profile.displayName,
        picture:       profile.picture            ?? profile._json?.picture,
        role:          'user',
        emailVerified: profile._json?.email_verified ?? false,
      };

      this.logger.log(`Auth0 validated: ${oauthUser.email}`);
      done(null, oauthUser);
    } catch (err) {
      this.logger.error('Auth0Strategy.validate failed', err);
      done(err, null);
    }
  }
}
