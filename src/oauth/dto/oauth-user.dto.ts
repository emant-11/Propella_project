export class OAuthUserDto {
  provider: string;       // always 'auth0'
  providerId: string;     // Auth0 unique user ID (the 'sub' claim)
  email: string;
  name: string;           // maps to User.name column
  displayName?: string;
  picture?: string;
  role: string;           // always 'user' — same default as local signup
  emailVerified: boolean;
}
