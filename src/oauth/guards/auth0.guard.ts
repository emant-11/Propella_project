import { Injectable } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';

/**
 * Use on GET /auth/oauth/login
 * Automatically redirects the browser to Auth0 login page.
 */
@Injectable()
export class Auth0LoginGuard extends AuthGuard('auth0') {}

/**
 * Use on GET /auth/oauth/callback
 * Validates Auth0 response and puts OAuthUserDto into req.user
 */
@Injectable()
export class Auth0CallbackGuard extends AuthGuard('auth0') {}
