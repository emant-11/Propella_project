import * as dotenv from 'dotenv';
dotenv.config();

import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import session  from 'express-session';   // ← ADD
import passport from 'passport';           // ← ADD

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  // ── ADD these 3 lines ──────────────────────────────────────────
  app.use(session({
    secret:            process.env.SESSION_SECRET || 'oauth_session_secret',
    resave:            false,
    saveUninitialized: false,
  }));
  app.use(passport.initialize());
  app.use(passport.session());
  // ──────────────────────────────────────────────────────────────

  // ... rest of your existing main.ts completely unchanged ...

  await app.listen(process.env.PORT ?? 3000);
}
bootstrap();