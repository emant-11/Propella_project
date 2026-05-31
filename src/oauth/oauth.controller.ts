import {
  Controller, Get, Req, Res,
  UseGuards, HttpStatus, Logger,
} from '@nestjs/common';
import { Request, Response } from 'express';
import { Auth0LoginGuard, Auth0CallbackGuard } from './guards/auth0.guard';
import { OAuthService } from './oauth.service';
import { OAuthUserDto } from './dto/oauth-user.dto';

@Controller('auth/oauth')
export class OAuthController {
  private readonly logger = new Logger(OAuthController.name);

  constructor(private readonly oauthService: OAuthService) {}

  /**
   * GET /auth/oauth/login
   * Guard handles redirect to Auth0 — no code runs here.
   */
  @UseGuards(Auth0LoginGuard)
  @Get('login')
  login() {}

  /**
   * GET /auth/oauth/callback
   * Auth0 redirects here after user logs in.
   * Guard validates the response → req.user is populated.
   */
  @UseGuards(Auth0CallbackGuard)
  @Get('callback')
  async callback(@Req() req: Request, @Res() res: Response) {
    try {
      const oauthUser  = req.user as OAuthUserDto;
      const user       = await this.oauthService.findOrCreateUser(oauthUser);
      const token      = this.oauthService.issueToken(user);

      return res.status(HttpStatus.OK).json({
        message:      'OAuth login successful',
        access_token: token.access_token,
        user: {
          id:    user.id,
          email: user.email,
          role:  user.role,
        },
      });
    } catch (err) {
      this.logger.error('OAuth callback failed', err);
      return res.status(HttpStatus.INTERNAL_SERVER_ERROR).json({
        message: 'OAuth login failed',
        error:   (err as any).message,
      });
    }
  }

  /**
   * GET /auth/oauth/status
   * Confirms OAuth module is loaded and running.
   */
  @Get('status')
  status() {
    return {
      oauth:    'active',
      provider: 'auth0',
      login:    '/auth/oauth/login',
    };
  }
}
