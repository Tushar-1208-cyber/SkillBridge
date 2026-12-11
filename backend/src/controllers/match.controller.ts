import { Request, Response, NextFunction } from 'express';
import prisma from '../prisma/client';
import { getMatchesForUser, calculateMatchScore, forceRefreshMatches } from '../services/matching.service';
import apiResponse from '../utils/apiResponse';

export const matchController = {
  // 1. GET /
  getMatches: async (req: Request, res: Response, next: NextFunction) => {
    const userId = (req as any).user.userId;
    try {
      const matches = await getMatchesForUser(userId);
      return apiResponse.success(res, 'AI matched users fetched successfully', matches);
    } catch (error) {
      next(error);
    }
  },

  // 2. GET /:userId
  getMatchBreakdown: async (req: Request, res: Response, next: NextFunction) => {
    const currentUserId = (req as any).user.userId;
    const { userId: candidateId } = req.params;

    try {
      // Fetch both users with their skills
      const currentUser = await prisma.user.findUnique({
        where: { id: currentUserId },
        include: {
          skillsOffered: { include: { skill: true } },
          skillsWanted: { include: { skill: true } },
        },
      });

      const candidate = await prisma.user.findUnique({
        where: { id: candidateId },
        include: {
          skillsOffered: { include: { skill: true } },
          skillsWanted: { include: { skill: true } },
        },
      });

      if (!currentUser || !candidate) {
        return apiResponse.error(res, 'One of the users was not found', null, 404);
      }

      const breakdown = calculateMatchScore(currentUser, candidate);
      return apiResponse.success(res, 'Match breakdown calculated successfully', breakdown);
    } catch (error) {
      next(error);
    }
  },

  // 3. POST /refresh
  refreshMatches: async (req: Request, res: Response, next: NextFunction) => {
    const userId = (req as any).user.userId;
    try {
      const matches = await forceRefreshMatches(userId);
      return apiResponse.success(res, 'AI matched users cache refreshed successfully', matches);
    } catch (error) {
      next(error);
    }
  },
};

export default matchController;
