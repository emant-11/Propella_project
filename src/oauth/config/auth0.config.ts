export const getAuth0Config = () => ({
  domain:       process.env.AUTH0_DOMAIN        || '',
  clientID:     process.env.AUTH0_CLIENT_ID     || '',
  clientSecret: process.env.AUTH0_CLIENT_SECRET || '',
  callbackURL:  process.env.AUTH0_CALLBACK_URL  || 'http://localhost:3000/auth/oauth/callback',
});
