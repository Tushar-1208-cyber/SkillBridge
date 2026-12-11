import { Request, Response, NextFunction } from 'express';
import prisma from '../prisma/client';
import apiResponse from '../utils/apiResponse';
import logger from '../utils/logger';

export const reviewController = {
  // 1. POST /session/:sessionId
  createReview: async (req: Request, res: Response, next: NextFunction) => {
    const reviewerId = (req as any).user.userId;
    const { sessionId } = req.params;
    const { rating, comment } = req.body;

    try {
      // Find the session
      const session = await prisma.session.findUnique({
        where: { id: sessionId },
      });

      if (!session) {
        return apiResponse.error(res, 'Session booking not found', null, 404);
      }

      if (session.status !== 'COMPLETED') {
        return apiResponse.error(res, 'You can only leave a review after a session has been successfully completed.', null, 400);
      }

      // Check if user was part of the session
      if (session.teacherId !== reviewerId && session.learnerId !== reviewerId) {
        return apiResponse.error(res, 'Unauthorized to review this session.', null, 403);
      }

      // Check if review already exists for this session
      const existingReview = await prisma.review.findUnique({
        where: { sessionId },
      });

      if (existingReview) {
        return apiResponse.error(res, 'You have already submitted a review for this session.', null, 400);
      }

      // Determine who is being reviewed (recipient)
      const reviewedId = session.teacherId === reviewerId ? session.learnerId : session.teacherId;

      let review: any;
      await prisma.$transaction(async (tx) => {
        // Create review
        review = await tx.review.create({
          data: {
            sessionId,
            reviewerId,
            reviewedId,
            rating,
            comment,
          },
        });

        // Recalculate average rating for the recipient
        const aggregates = await tx.review.aggregate({
          where: { reviewedId },
          _avg: { rating: true },
          _count: { rating: true },
        });

        const newAvgRating = aggregates._avg.rating || 0;
        const newTotalReviews = aggregates._count.rating || 0;

        // Update user profile with fresh aggregates
        await tx.user.update({
          where: { id: reviewedId },
          data: {
            avgRating: parseFloat(newAvgRating.toFixed(2)),
            totalReviews: newTotalReviews,
          },
        });
      });

      logger.info(`Review created successfully for user ${reviewedId} by reviewer ${reviewerId}`);
      return apiResponse.success(res, 'Review submitted successfully!', review, 201);
    } catch (error) {
      next(error);
    }
  },

  // 2. GET /user/:userId
  getUserReviews: async (req: Request, res: Response, next: NextFunction) => {
    const { userId } = req.params;
    try {
      const reviews = await prisma.review.findMany({
        where: { reviewedId: userId },
        include: {
          reviewer: {
            select: { id: true, username: true, fullName: true, avatarUrl: true },
          },
          session: {
            include: { skill: true },
          },
        },
        orderBy: { createdAt: 'desc' },
      });

      return apiResponse.success(res, 'Reviews retrieved successfully', reviews);
    } catch (error) {
      next(error);
    }
  },
};

export default reviewController;
