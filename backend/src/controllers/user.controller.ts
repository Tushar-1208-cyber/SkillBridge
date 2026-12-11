import { Request, Response, NextFunction } from 'express';
import prisma from '../prisma/client';
import cloudinaryService from '../services/cloudinary.service';
import apiResponse from '../utils/apiResponse';

export const userController = {
  // 1. GET /me
  getProfile: async (req: Request, res: Response, next: NextFunction) => {
    const userId = (req as any).user.userId;
    try {
      const user = await prisma.user.findUnique({
        where: { id: userId },
        include: {
          skillsOffered: { include: { skill: true } },
          skillsWanted: { include: { skill: true } },
        },
      });

      if (!user) {
        return apiResponse.error(res, 'User profile not found', null, 404);
      }

      const { passwordHash: _, ...safeUser } = user;
      return apiResponse.success(res, 'Profile retrieved successfully', safeUser);
    } catch (error) {
      next(error);
    }
  },

  // 2. PUT /me
  updateProfile: async (req: Request, res: Response, next: NextFunction) => {
    const userId = (req as any).user.userId;
    const { fullName, bio, location } = req.body;
    try {
      const updatedUser = await prisma.user.update({
        where: { id: userId },
        data: {
          fullName,
          bio,
          location,
        },
        include: {
          skillsOffered: { include: { skill: true } },
          skillsWanted: { include: { skill: true } },
        },
      });

      const { passwordHash: _, ...safeUser } = updatedUser;
      return apiResponse.success(res, 'Profile updated successfully', safeUser);
    } catch (error) {
      next(error);
    }
  },

  // 3. POST /me/avatar
  uploadAvatar: async (req: Request, res: Response, next: NextFunction) => {
    const userId = (req as any).user.userId;
    try {
      if (!req.file) {
        return apiResponse.error(res, 'No avatar file was uploaded.', null, 400);
      }

      // Upload avatar file
      const avatarUrl = await cloudinaryService.uploadAvatar(req.file);

      // Save to database
      const user = await prisma.user.update({
        where: { id: userId },
        data: { avatarUrl },
        select: { id: true, email: true, username: true, fullName: true, avatarUrl: true },
      });

      return apiResponse.success(res, 'Avatar image uploaded successfully!', user);
    } catch (error) {
      next(error);
    }
  },

  // 4. GET /:username
  getPublicProfile: async (req: Request, res: Response, next: NextFunction) => {
    const { username } = req.params;
    try {
      const user = await prisma.user.findUnique({
        where: { username },
        include: {
          skillsOffered: { include: { skill: true } },
          skillsWanted: { include: { skill: true } },
          reviewsReceived: {
            include: {
              reviewer: {
                select: { id: true, username: true, fullName: true, avatarUrl: true },
              },
            },
            orderBy: { createdAt: 'desc' },
          },
        },
      });

      if (!user) {
        return apiResponse.error(res, 'User public profile not found', null, 404);
      }

      const { passwordHash: _, ...safeUser } = user;
      return apiResponse.success(res, 'Public profile retrieved successfully', safeUser);
    } catch (error) {
      next(error);
    }
  },

  // 5. GET /search
  searchUsers: async (req: Request, res: Response, next: NextFunction) => {
    const query = req.query.q as string;
    try {
      if (!query) {
        return apiResponse.success(res, 'Empty query results', []);
      }

      const users = await prisma.user.findMany({
        where: {
          isVerified: true,
          OR: [
            { fullName: { contains: query, mode: 'insensitive' } },
            { username: { contains: query, mode: 'insensitive' } },
            {
              skillsOffered: {
                some: {
                  skill: { name: { contains: query, mode: 'insensitive' } },
                },
              },
            },
          ],
        },
        select: {
          id: true,
          username: true,
          fullName: true,
          avatarUrl: true,
          bio: true,
          avgRating: true,
          totalReviews: true,
          location: true,
          skillsOffered: {
            include: { skill: true },
          },
          skillsWanted: {
            include: { skill: true },
          },
        },
        take: 20,
      });

      return apiResponse.success(res, 'Search results fetched successfully', users);
    } catch (error) {
      next(error);
    }
  },
};

export default userController;
