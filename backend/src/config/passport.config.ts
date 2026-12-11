import passport from 'passport';
import { Strategy as GoogleStrategy } from 'passport-google-oauth20';
import prisma from '../prisma/client';
import creditService from '../services/credit.service';
import logger from '../utils/logger';

const GOOGLE_CLIENT_ID = process.env.GOOGLE_CLIENT_ID || 'mock_client_id';
const GOOGLE_CLIENT_SECRET = process.env.GOOGLE_CLIENT_SECRET || 'mock_client_secret';
const backendUrl = process.env.PORT ? `http://localhost:${process.env.PORT}` : 'http://localhost:5000';

passport.use(
  new GoogleStrategy(
    {
      clientID: GOOGLE_CLIENT_ID,
      clientSecret: GOOGLE_CLIENT_SECRET,
      callbackURL: `${backendUrl}/api/auth/google/callback`,
    },
    async (accessToken, refreshToken, profile, done) => {
      try {
        const email = profile.emails && profile.emails[0]?.value;
        if (!email) {
          return done(new Error('No email found in Google profile'));
        }

        // 1. Check if user already exists with this Google ID
        let user = await prisma.user.findUnique({
          where: { googleId: profile.id },
        });

        if (user) {
          return done(null, user);
        }

        // 2. Check if user already exists with this Email
        user = await prisma.user.findUnique({
          where: { email },
        });

        if (user) {
          // Link Google auth
          user = await prisma.user.update({
            where: { email },
            data: {
              googleId: profile.id,
              isGoogleAuth: true,
              isVerified: true,
            },
          });
          return done(null, user);
        }

        // 3. Create a new user with Google details
        const baseUsername = email.split('@')[0].toLowerCase().replace(/[^a-z0-9]/g, '');
        let username = baseUsername;
        let suffix = 1;
        
        // Ensure unique username
        while (await prisma.user.findUnique({ where: { username } })) {
          username = `${baseUsername}${suffix}`;
          suffix++;
        }

        await prisma.$transaction(async (tx) => {
          user = await tx.user.create({
            data: {
              email,
              username,
              fullName: profile.displayName || 'Google Exchanger',
              avatarUrl: profile.photos && profile.photos[0]?.value,
              isGoogleAuth: true,
              isVerified: true,
              googleId: profile.id,
            },
          });

          // Gift welcome bonus
          await creditService.addWelcomeBonus(user.id, tx);
        });

        logger.info(`Registered and authenticated new Google user: ${username}`);
        return done(null, user);
      } catch (err) {
        logger.error(`Google Strategy OAuth error: ${err.message}`);
        return done(err);
      }
    }
  )
);

passport.serializeUser((user: any, done) => {
  done(null, user.id);
});

passport.deserializeUser(async (id: string, done) => {
  try {
    const user = await prisma.user.findUnique({ where: { id } });
    done(null, user);
  } catch (err) {
    done(err);
  }
});

export default passport;
