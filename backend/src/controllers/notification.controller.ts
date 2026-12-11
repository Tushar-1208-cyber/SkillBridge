import { Request, Response, NextFunction } from 'express';
import prisma from '../prisma/client';
import apiResponse from '../utils/apiResponse';

export const notificationController = {
  // 1. GET /
  getNotifications: async (req: Request, res: Response, next: NextFunction) => {
    const userId = (req as any).user.userId;
    try {
      const notifications = await prisma.notification.findMany({
        where: { userId },
        orderBy: { createdAt: 'desc' },
      });

      return apiResponse.success(res, 'Notifications fetched successfully', notifications);
    } catch (error) {
      next(error);
    }
  },

  // 2. PUT /:id/read
  markAsRead: async (req: Request, res: Response, next: NextFunction) => {
    const userId = (req as any).user.userId;
    const { id } = req.params;

    try {
      const notification = await prisma.notification.findUnique({ where: { id } });
      
      if (!notification || notification.userId !== userId) {
        return apiResponse.error(res, 'Notification not found or access denied.', null, 404);
      }

      const updated = await prisma.notification.update({
        where: { id },
        data: { isRead: true },
      });

      return apiResponse.success(res, 'Notification marked as read successfully', updated);
    } catch (error) {
      next(error);
    }
  },

  // 3. PUT /read-all
  markAllAsRead: async (req: Request, res: Response, next: NextFunction) => {
    const userId = (req as any).user.userId;
    try {
      await prisma.notification.updateMany({
        where: { userId, isRead: false },
        data: { isRead: true },
      });

      return apiResponse.success(res, 'All notifications marked as read successfully');
    } catch (error) {
      next(error);
    }
  },

  // 4. DELETE /:id
  deleteNotification: async (req: Request, res: Response, next: NextFunction) => {
    const userId = (req as any).user.userId;
    const { id } = req.params;

    try {
      const notification = await prisma.notification.findUnique({ where: { id } });
      
      if (!notification || notification.userId !== userId) {
        return apiResponse.error(res, 'Notification not found or access denied.', null, 404);
      }

      await prisma.notification.delete({ where: { id } });

      return apiResponse.success(res, 'Notification successfully deleted');
    } catch (error) {
      next(error);
    }
  },
};

export default notificationController;
