import { Request, Response, NextFunction } from 'express';
import bcrypt from 'bcryptjs';
import crypto from 'crypto';
import prisma from '../prisma/client';
import { generateAccessToken, generateRefreshToken, verifyRefreshToken } from '../utils/generateToken';
import cacheService from '../services/redis.service';
import emailService from '../services/email.service';
import creditService from '../services/credit.service';
import apiResponse from '../utils/apiResponse';
import logger from '../utils/logger';

export const authController = {
  // 1. POST /register
  register: async (req: Request, res: Response, next: NextFunction) => {
    const { email, username, password, fullName } = req.body;
    try {
      // Check if user exists
      const existingUser = await prisma.user.findFirst({
        where: {
          OR: [{ email }, { username }],
        },
      });

      if (existingUser) {
        return apiResponse.error(res, 'Email or username already exists', null, 400);
      }

      // Hash password (bcrypt rounds: 12)
      const passwordHash = await bcrypt.hash(password, 12);

      // Setup Verification Token
      const verificationToken = crypto.randomBytes(32).toString('hex');
      
      let user: any;
      await prisma.$transaction(async (tx) => {
        // Create user
        user = await tx.user.create({
          data: {
            email,
            username,
            passwordHash,
            fullName,
            isVerified: false,
          },
        });

        // Seed welcome credits
        await creditService.addWelcomeBonus(user.id, tx);
      });

      // Cache verification token for 24h
      await cacheService.setex(`verify:${verificationToken}`, 24 * 60 * 60, user.id);

      // Send Welcome Verification Email
      await emailService.sendVerificationEmail(email, fullName, verificationToken);

      const { passwordHash: _, ...safeUser } = user;
      
      return apiResponse.success(
        res,
        'Registration successful! Please check your email to verify your account.',
        safeUser,
        201
      );
    } catch (error) {
      next(error);
    }
  },

  // 2. POST /login
  login: async (req: Request, res: Response, next: NextFunction) => {
    const { email, password } = req.body;
    try {
      const user = await prisma.user.findUnique({
        where: { email },
      });

      if (!user || !user.passwordHash) {
        return apiResponse.error(res, 'Invalid email or password credentials', null, 401);
      }

      // Compare password
      const isMatch = await bcrypt.compare(password, user.passwordHash);
      if (!isMatch) {
        return apiResponse.error(res, 'Invalid email or password credentials', null, 401);
      }

      // Check verification
      if (!user.isVerified) {
        return apiResponse.error(res, 'Account not verified. Please verify your email first.', null, 403);
      }

      const payload = { userId: user.id, email: user.email };
      const accessToken = generateAccessToken(payload);
      const refreshToken = generateRefreshToken(payload);

      // Save refresh token to database
      const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000); // 7 days
      await prisma.refreshToken.create({
        data: {
          userId: user.id,
          token: refreshToken,
          expiresAt,
        },
      });

      // Set cookie for refresh token
      res.cookie('refreshToken', refreshToken, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'strict',
        maxAge: 7 * 24 * 60 * 60 * 1000,
      });

      const { passwordHash: _, ...safeUser } = user;

      return apiResponse.success(res, 'Login successful!', {
        user: safeUser,
        accessToken,
      });
    } catch (error) {
      next(error);
    }
  },

  // 3. POST /logout
  logout: async (req: Request, res: Response, next: NextFunction) => {
    const refreshToken = req.cookies.refreshToken || req.body.refreshToken;
    try {
      if (refreshToken) {
        // Delete refresh token from DB
        await prisma.refreshToken.deleteMany({
          where: { token: refreshToken },
        });
      }

      // Clear cookie
      res.clearCookie('refreshToken');
      return apiResponse.success(res, 'Logged out successfully');
    } catch (error) {
      next(error);
    }
  },

  // 4. POST /refresh-token
  refreshToken: async (req: Request, res: Response, next: NextFunction) => {
    const refreshToken = req.cookies.refreshToken || req.body.refreshToken;
    try {
      if (!refreshToken) {
        return apiResponse.error(res, 'Refresh token is required', null, 401);
      }

      // Verify token inside db
      const tokenRecord = await prisma.refreshToken.findUnique({
        where: { token: refreshToken },
      });

      if (!tokenRecord || tokenRecord.expiresAt < new Date()) {
        return apiResponse.error(res, 'Invalid or expired refresh token', null, 401);
      }

      const decoded = verifyRefreshToken(refreshToken);
      const payload = { userId: decoded.userId, email: decoded.email };
      const newAccessToken = generateAccessToken(payload);

      return apiResponse.success(res, 'Token refreshed successfully', {
        accessToken: newAccessToken,
      });
    } catch (error) {
      logger.warn(`Refresh token attempt failed: ${error.message}`);
      return apiResponse.error(res, 'Invalid refresh token session', error.message, 401);
    }
  },

  // 5. POST /forgot-password
  forgotPassword: async (req: Request, res: Response, next: NextFunction) => {
    const { email } = req.body;
    try {
      const user = await prisma.user.findUnique({ where: { email } });
      if (!user) {
        // Obfuscate user exists checks for security
        return apiResponse.success(res, 'If your email is registered, you will receive an OTP code.');
      }

      // Generate 6-digit OTP code
      const otp = Math.floor(100000 + Math.random() * 900000).toString();

      // Store in Redis (10 minute TTL)
      await cacheService.setex(`otp:${email}`, 10 * 60, otp);

      // Email OTP
      await emailService.sendResetOtpEmail(email, otp);

      return apiResponse.success(res, 'Password reset OTP sent to registered email.');
    } catch (error) {
      next(error);
    }
  },

  // 6. POST /verify-otp
  verifyOtp: async (req: Request, res: Response, next: NextFunction) => {
    const { email, otp } = req.body;
    try {
      const cachedOtp = await cacheService.get(`otp:${email}`);
      if (!cachedOtp || cachedOtp !== otp) {
        return apiResponse.error(res, 'Invalid or expired OTP code', null, 400);
      }

      // Generate temporary reset session token
      const resetToken = crypto.randomBytes(32).toString('hex');
      // Store in Redis for 10 min
      await cacheService.setex(`reset_session:${resetToken}`, 10 * 60, email);
      // Delete OTP
      await cacheService.del(`otp:${email}`);

      return apiResponse.success(res, 'OTP verified successfully.', { resetToken });
    } catch (error) {
      next(error);
    }
  },

  // 7. POST /reset-password
  resetPassword: async (req: Request, res: Response, next: NextFunction) => {
    const { token, password } = req.body;
    try {
      const email = await cacheService.get(`reset_session:${token}`);
      if (!email) {
        return apiResponse.error(res, 'Invalid or expired reset session token', null, 400);
      }

      const passwordHash = await bcrypt.hash(password, 12);

      await prisma.$transaction([
        // Update password
        prisma.user.update({
          where: { email },
          data: { passwordHash },
        }),
        // Invalidate all active refresh tokens for this user
        prisma.refreshToken.deleteMany({
          where: {
            user: { email },
          },
        }),
      ]);

      // Delete reset session
      await cacheService.del(`reset_session:${token}`);

      return apiResponse.success(res, 'Password reset successful!');
    } catch (error) {
      next(error);
    }
  },

  // 8. GET /verify-email/:token
  verifyEmail: async (req: Request, res: Response, next: NextFunction) => {
    const { token } = req.params;
    try {
      const userId = await cacheService.get(`verify:${token}`);
      if (!userId) {
        return apiResponse.error(res, 'Invalid or expired email verification link.', null, 400);
      }

      await prisma.user.update({
        where: { id: userId },
        data: { isVerified: true },
      });

      // Clear token
      await cacheService.del(`verify:${token}`);

      return apiResponse.success(res, 'Your email has been successfully verified! You may now log in.');
    } catch (error) {
      next(error);
    }
  },

  // 9. GET /me
  getMe: async (req: Request, res: Response, next: NextFunction) => {
    try {
      const userId = (req as any).user.userId;
      const user = await prisma.user.findUnique({
        where: { id: userId },
        include: {
          skillsOffered: { include: { skill: true } },
          skillsWanted: { include: { skill: true } },
        },
      });

      if (!user) {
        return apiResponse.error(res, 'User session not found', null, 404);
      }

      const { passwordHash: _, ...safeUser } = user;
      return apiResponse.success(res, 'User session retrieved successfully', safeUser);
    } catch (error) {
      next(error);
    }
  },
};

export default authController;
