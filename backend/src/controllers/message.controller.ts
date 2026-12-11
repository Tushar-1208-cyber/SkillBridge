import { Request, Response, NextFunction } from 'express';
import prisma from '../prisma/client';
import apiResponse from '../utils/apiResponse';
import logger from '../utils/logger';

export const messageController = {
  // 1. GET /conversations
  getConversations: async (req: Request, res: Response, next: NextFunction) => {
    const userId = (req as any).user.userId;

    try {
      // Find all messages involving the current user
      const messages = await prisma.message.findMany({
        where: {
          OR: [{ senderId: userId }, { receiverId: userId }],
        },
        orderBy: { createdAt: 'desc' },
      });

      // Group by user
      const conversationMap = new Map<string, any>();

      for (const msg of messages) {
        const partnerId = msg.senderId === userId ? msg.receiverId : msg.senderId;
        
        if (!conversationMap.has(partnerId)) {
          conversationMap.set(partnerId, {
            lastMessage: msg,
            unreadCount: 0,
          });
        }

        // Count unread messages received by the current user
        if (msg.receiverId === userId && !msg.isRead) {
          const current = conversationMap.get(partnerId);
          current.unreadCount += 1;
        }
      }

      // Fetch user profile info for all unique partners
      const partnerIds = Array.from(conversationMap.keys());
      const partners = await prisma.user.findMany({
        where: { id: { in: partnerIds } },
        select: { id: true, username: true, fullName: true, avatarUrl: true },
      });

      const conversations = partners.map((partner) => {
        const data = conversationMap.get(partner.id);
        return {
          partner,
          lastMessage: data.lastMessage,
          unreadCount: data.unreadCount,
        };
      });

      // Sort by last message time
      conversations.sort((a, b) => b.lastMessage.createdAt.getTime() - a.lastMessage.createdAt.getTime());

      return apiResponse.success(res, 'Conversations fetched successfully', conversations);
    } catch (error) {
      next(error);
    }
  },

  // 2. GET /:userId
  getMessageHistory: async (req: Request, res: Response, next: NextFunction) => {
    const currentUserId = (req as any).user.userId;
    const { userId: partnerId } = req.params;
    const page = parseInt(req.query.page as string, 10) || 1;
    const limit = parseInt(req.query.limit as string, 10) || 50;
    const skip = (page - 1) * limit;

    try {
      const messages = await prisma.message.findMany({
        where: {
          OR: [
            { senderId: currentUserId, receiverId: partnerId },
            { senderId: partnerId, receiverId: currentUserId },
          ],
        },
        orderBy: { createdAt: 'desc' },
        skip,
        take: limit,
        include: {
          sender: { select: { id: true, username: true, fullName: true, avatarUrl: true } },
        },
      });

      // Reverse messages list so they appear chronologically in chat interface
      messages.reverse();

      const total = await prisma.message.count({
        where: {
          OR: [
            { senderId: currentUserId, receiverId: partnerId },
            { senderId: partnerId, receiverId: currentUserId },
          ],
        },
      });

      return apiResponse.paginated(res, 'Messages history fetched', messages, page, limit, total);
    } catch (error) {
      next(error);
    }
  },

  // 3. POST /:userId
  sendMessage: async (req: Request, res: Response, next: NextFunction) => {
    const senderId = (req as any).user.userId;
    const { userId: receiverId } = req.params;
    const { content } = req.body;

    try {
      if (!content) {
        return apiResponse.error(res, 'Message content cannot be blank.', null, 400);
      }

      // Check if receiver exists
      const receiver = await prisma.user.findUnique({ where: { id: receiverId } });
      if (!receiver) {
        return apiResponse.error(res, 'Message receiver not found.', null, 404);
      }

      const message = await prisma.message.create({
        data: {
          senderId,
          receiverId,
          content,
          isRead: false,
        },
        include: {
          sender: { select: { id: true, username: true, fullName: true, avatarUrl: true } },
        },
      });

      return apiResponse.success(res, 'Message sent successfully', message, 201);
    } catch (error) {
      next(error);
    }
  },

  // 4. PUT /:userId/read
  markMessagesAsRead: async (req: Request, res: Response, next: NextFunction) => {
    const receiverId = (req as any).user.userId;
    const { userId: senderId } = req.params;

    try {
      await prisma.message.updateMany({
        where: {
          senderId,
          receiverId,
          isRead: false,
        },
        data: { isRead: true },
      });

      return apiResponse.success(res, 'Messages marked as read successfully');
    } catch (error) {
      next(error);
    }
  },
};

export default messageController;
