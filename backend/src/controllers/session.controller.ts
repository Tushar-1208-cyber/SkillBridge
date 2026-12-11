import { Request, Response, NextFunction } from 'express';
import axios from 'axios';
import prisma from '../prisma/client';
import creditService from '../services/credit.service';
import emailService from '../services/email.service';
import notificationService from '../services/notification.service';
import apiResponse from '../utils/apiResponse';
import logger from '../utils/logger';

const DAILY_CO_API_KEY = process.env.DAILY_CO_API_KEY;
const DAILY_CO_BASE_URL = process.env.DAILY_CO_BASE_URL || 'https://api.daily.co/v1';

export const sessionController = {
  // 1. GET /
  getSessions: async (req: Request, res: Response, next: NextFunction) => {
    const userId = (req as any).user.userId;
    const { status } = req.query;

    try {
      let filter: any = {
        OR: [{ teacherId: userId }, { learnerId: userId }],
      };

      if (status) {
        const uppercaseStatus = (status as string).toUpperCase();
        if (uppercaseStatus === 'UPCOMING') {
          filter.status = { in: ['CONFIRMED', 'IN_PROGRESS'] };
        } else if (uppercaseStatus === 'PAST') {
          filter.status = { in: ['COMPLETED', 'CANCELLED'] };
        } else {
          filter.status = uppercaseStatus;
        }
      }

      const sessions = await prisma.session.findMany({
        where: filter,
        include: {
          teacher: { select: { id: true, username: true, fullName: true, avatarUrl: true, avgRating: true } },
          learner: { select: { id: true, username: true, fullName: true, avatarUrl: true, avgRating: true } },
          skill: true,
          review: true,
        },
        orderBy: { scheduledAt: 'desc' },
      });

      return apiResponse.success(res, 'Sessions fetched successfully', sessions);
    } catch (error) {
      next(error);
    }
  },

  // 2. POST /
  createSessionRequest: async (req: Request, res: Response, next: NextFunction) => {
    const learnerId = (req as any).user.userId;
    const { teacherId, skillId, scheduledAt, durationMin, teacherNote } = req.body;

    try {
      if (learnerId === teacherId) {
        return apiResponse.error(res, 'You cannot book a session with yourself.', null, 400);
      }

      // Check credit balance (must have at least 50 credits to book)
      const creditCost = 50; // Standard cost per 1hr session
      const canBook = await creditService.canBookSession(learnerId, creditCost);
      if (!canBook) {
        return apiResponse.error(
          res,
          'Insufficient credits. You need at least 50 credits to book a session.',
          null,
          400
        );
      }

      // Check if teacher exists
      const teacher = await prisma.user.findUnique({ where: { id: teacherId } });
      if (!teacher) {
        return apiResponse.error(res, 'Teacher profile not found', null, 404);
      }

      // Check if skill exists
      const skill = await prisma.skill.findUnique({ where: { id: skillId } });
      if (!skill) {
        return apiResponse.error(res, 'Skill selection not found', null, 404);
      }

      const scheduledDate = new Date(scheduledAt);
      if (scheduledDate.getTime() < Date.now()) {
        return apiResponse.error(res, 'You cannot schedule a session in the past.', null, 400);
      }

      // Create booking request (PENDING)
      const session = await prisma.session.create({
        data: {
          learnerId,
          teacherId,
          skillId,
          scheduledAt: scheduledDate,
          durationMin: durationMin || 60,
          creditCost,
          status: 'PENDING',
          teacherNote,
        },
        include: {
          skill: true,
          learner: { select: { id: true, fullName: true, username: true } },
          teacher: { select: { id: true, fullName: true, username: true, email: true } },
        },
      });

      // Send email alert to teacher
      const formattedDate = scheduledDate.toLocaleString();
      await emailService.sendSessionRequestEmail(
        session.teacher.email,
        session.teacher.fullName,
        session.learner.fullName,
        session.skill.name,
        formattedDate
      );

      // Create in-app notice
      await notificationService.createNotification(
        teacherId,
        'New Session Request Received',
        `${session.learner.fullName} wants to learn ${session.skill.name} from you on ${formattedDate}`,
        'SESSION_REQUEST',
        `/sessions`
      );

      return apiResponse.success(res, 'Booking request created successfully!', session, 201);
    } catch (error) {
      next(error);
    }
  },

  // 3. GET /:id
  getSessionById: async (req: Request, res: Response, next: NextFunction) => {
    const { id } = req.params;
    const userId = (req as any).user.userId;

    try {
      const session = await prisma.session.findUnique({
        where: { id },
        include: {
          teacher: { select: { id: true, username: true, fullName: true, avatarUrl: true, avgRating: true, totalReviews: true } },
          learner: { select: { id: true, username: true, fullName: true, avatarUrl: true, avgRating: true, totalReviews: true } },
          skill: true,
          review: true,
        },
      });

      if (!session) {
        return apiResponse.error(res, 'Session not found', null, 404);
      }

      // Protect against privacy leaks
      if (session.teacherId !== userId && session.learnerId !== userId) {
        return apiResponse.error(res, 'Unauthorized view access.', null, 403);
      }

      return apiResponse.success(res, 'Session details fetched', session);
    } catch (error) {
      next(error);
    }
  },

  // 4. PUT /:id/confirm
  confirmSession: async (req: Request, res: Response, next: NextFunction) => {
    const { id } = req.params;
    const teacherId = (req as any).user.userId;

    try {
      const session = await prisma.session.findUnique({
        where: { id },
        include: {
          learner: { select: { id: true, email: true, fullName: true, username: true } },
          teacher: { select: { id: true, fullName: true, username: true } },
          skill: true,
        },
      });

      if (!session) {
        return apiResponse.error(res, 'Session not found', null, 404);
      }

      if (session.teacherId !== teacherId) {
        return apiResponse.error(res, 'Only the designated teacher can confirm this session booking.', null, 403);
      }

      if (session.status !== 'PENDING') {
        return apiResponse.error(res, `Session is currently ${session.status} and cannot be confirmed.`, null, 400);
      }

      // Deduct from learner, hold credits in escrow
      await creditService.holdEscrow(session.id);

      // Confirm session in DB
      const updatedSession = await prisma.session.update({
        where: { id },
        data: { status: 'CONFIRMED' },
      });

      // Send email alert to learner
      const formattedDate = session.scheduledAt.toLocaleString();
      await emailService.sendSessionConfirmedEmail(
        session.learner.email,
        session.learner.fullName,
        session.teacher.fullName,
        session.skill.name,
        formattedDate,
        session.id
      );

      // Create in-app notice
      await notificationService.createNotification(
        session.learnerId,
        'Session Booking Confirmed!',
        `Your session with ${session.teacher.fullName} for ${session.skill.name} has been confirmed.`,
        'SESSION_CONFIRMED',
        `/session-room/${session.id}`
      );

      return apiResponse.success(res, 'Session booking confirmed and escrow secured.', updatedSession);
    } catch (error) {
      next(error);
    }
  },

  // 5. PUT /:id/cancel
  cancelSession: async (req: Request, res: Response, next: NextFunction) => {
    const { id } = req.params;
    const userId = (req as any).user.userId;
    const { reason } = req.body;

    try {
      const session = await prisma.session.findUnique({
        where: { id },
      });

      if (!session) {
        return apiResponse.error(res, 'Session not found', null, 404);
      }

      if (session.teacherId !== userId && session.learnerId !== userId) {
        return apiResponse.error(res, 'Unauthorized booking cancellation request.', null, 403);
      }

      if (session.status === 'COMPLETED' || session.status === 'CANCELLED') {
        return apiResponse.error(res, `Session already ${session.status} and cannot be cancelled.`, null, 400);
      }

      const wasConfirmed = session.status === 'CONFIRMED' || session.status === 'IN_PROGRESS';

      // Cancel session in DB
      const updatedSession = await prisma.session.update({
        where: { id },
        data: {
          status: 'CANCELLED',
          cancelReason: reason || 'Cancelled by user',
        },
      });

      // Refund learner if it was confirmed
      if (wasConfirmed) {
        await creditService.refundLearner(session.id, true);
      }

      // Notify the other participant
      const otherParticipantId = session.teacherId === userId ? session.learnerId : session.teacherId;
      await notificationService.createNotification(
        otherParticipantId,
        'Session Cancelled',
        `A scheduled session has been cancelled. Reason: ${reason || 'Cancelled by peer'}`,
        'SESSION_CANCELLED',
        `/sessions`
      );

      return apiResponse.success(res, 'Session successfully cancelled and refund processed.', updatedSession);
    } catch (error) {
      next(error);
    }
  },

  // 6. PUT /:id/start
  startSession: async (req: Request, res: Response, next: NextFunction) => {
    const { id } = req.params;
    const userId = (req as any).user.userId;

    try {
      const session = await prisma.session.findUnique({ where: { id } });
      if (!session) {
        return apiResponse.error(res, 'Session not found', null, 404);
      }

      if (session.teacherId !== userId && session.learnerId !== userId) {
        return apiResponse.error(res, 'Unauthorized session access.', null, 403);
      }

      if (session.status !== 'CONFIRMED') {
        return apiResponse.error(res, `Session currently ${session.status} and cannot be started.`, null, 400);
      }

      const updatedSession = await prisma.session.update({
        where: { id },
        data: { status: 'IN_PROGRESS' },
      });

      return apiResponse.success(res, 'Session is now live!', updatedSession);
    } catch (error) {
      next(error);
    }
  },

  // 7. PUT /:id/complete
  completeSession: async (req: Request, res: Response, next: NextFunction) => {
    const { id } = req.params;
    const teacherId = (req as any).user.userId;

    try {
      const session = await prisma.session.findUnique({ where: { id } });
      if (!session) {
        return apiResponse.error(res, 'Session not found', null, 404);
      }

      if (session.teacherId !== teacherId) {
        return apiResponse.error(res, 'Only the teacher can mark this session as completed.', null, 403);
      }

      if (session.status !== 'IN_PROGRESS' && session.status !== 'CONFIRMED') {
        return apiResponse.error(res, 'Only active or confirmed sessions can be marked completed.', null, 400);
      }

      // Complete session
      const updatedSession = await prisma.session.update({
        where: { id },
        data: {
          status: 'COMPLETED',
          completedAt: new Date(),
        },
      });

      // Release credits from escrow to teacher
      await creditService.releaseEscrowToTeacher(session.id);

      // Increment stats for both users
      await prisma.user.update({
        where: { id: session.teacherId },
        data: { totalSessions: { increment: 1 } },
      });
      await prisma.user.update({
        where: { id: session.learnerId },
        data: { totalSessions: { increment: 1 } },
      });

      // Notify learner
      await notificationService.createNotification(
        session.learnerId,
        'Session Completed! 🌟',
        'Your session is completed. Please leave a rating and review for your teacher!',
        'SESSION_COMPLETED',
        `/sessions`
      );

      return apiResponse.success(res, 'Session completed and teacher credits released!', updatedSession);
    } catch (error) {
      next(error);
    }
  },

  // 8. POST /:id/room
  createRoom: async (req: Request, res: Response, next: NextFunction) => {
    const { id } = req.params;
    const userId = (req as any).user.userId;

    try {
      const session = await prisma.session.findUnique({ where: { id } });
      if (!session) {
        return apiResponse.error(res, 'Session not found', null, 404);
      }

      if (session.teacherId !== userId && session.learnerId !== userId) {
        return apiResponse.error(res, 'Unauthorized room access.', null, 403);
      }

      // If room already exists, return it
      if (session.roomUrl) {
        return apiResponse.success(res, 'Room already exists', { roomUrl: session.roomUrl, roomId: session.roomId });
      }

      let roomUrl = '';
      let roomId = '';

      // Generate room via Daily.co or fallback mock
      if (DAILY_CO_API_KEY) {
        try {
          const response = await axios.post(
            `${DAILY_CO_BASE_URL}/rooms`,
            {
              name: `session-${session.id}`,
              privacy: 'public',
              properties: {
                enable_chat: true,
                enable_screenshare: true,
                exp: Math.floor(session.scheduledAt.getTime() / 1000) + 7200, // Expires 2h after start
              },
            },
            {
              headers: {
                Authorization: `Bearer ${DAILY_CO_API_KEY}`,
                'Content-Type': 'application/json',
              },
            }
          );

          roomUrl = response.data.url;
          roomId = response.data.id || `daily-room-${session.id}`;
        } catch (apiError) {
          logger.error(`Daily.co API call failed: ${apiError.message}. Using mockup room fallback.`);
          // Mockup fallback
          roomUrl = `https://meet.jit.si/skillbridge-session-${session.id}`;
          roomId = `mock-room-${session.id}`;
        }
      } else {
        // Local developer mock room URL
        roomUrl = `https://meet.jit.si/skillbridge-session-${session.id}`;
        roomId = `mock-room-${session.id}`;
        logger.info(`Generated mock video call room URL for session ${session.id}`);
      }

      // Save room to session database
      const updated = await prisma.session.update({
        where: { id },
        data: { roomUrl, roomId },
      });

      return apiResponse.success(res, 'Session video room generated!', {
        roomUrl: updated.roomUrl,
        roomId: updated.roomId,
      });
    } catch (error) {
      next(error);
    }
  },

  // 9. GET /:id/room
  getRoom: async (req: Request, res: Response, next: NextFunction) => {
    const { id } = req.params;
    const userId = (req as any).user.userId;

    try {
      const session = await prisma.session.findUnique({
        where: { id },
        select: { teacherId: true, learnerId: true, roomUrl: true, roomId: true },
      });

      if (!session) {
        return apiResponse.error(res, 'Session not found', null, 404);
      }

      if (session.teacherId !== userId && session.learnerId !== userId) {
        return apiResponse.error(res, 'Unauthorized room access.', null, 403);
      }

      return apiResponse.success(res, 'Session room details fetched successfully', {
        roomUrl: session.roomUrl || null,
        roomId: session.roomId || null,
      });
    } catch (error) {
      next(error);
    }
  },
};

export default sessionController;
