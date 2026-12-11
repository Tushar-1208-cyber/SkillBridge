import prisma from '../prisma/client';
import logger from '../utils/logger';

// We import late to avoid circular dependencies with socket setup
let ioInstance: any = null;

export const setSocketIoInstanceForNotifications = (io: any) => {
  ioInstance = io;
};

export const notificationService = {
  createNotification: async (
    userId: string,
    title: string,
    body: string,
    type: string,
    link?: string
  ) => {
    try {
      const notification = await prisma.notification.create({
        data: {
          userId,
          title,
          body,
          type,
          link,
        },
      });

      logger.info(`Notification created for user ${userId}: "${title}"`);

      // Emit socket notification if user is online
      if (ioInstance) {
        ioInstance.to(`user:${userId}`).emit('new_notification', notification);
        logger.debug(`Emitted notification socket event to user:${userId}`);
      }

      return notification;
    } catch (error) {
      logger.error(`Failed to create notification: ${error.message}`);
      return null;
    }
  },

  getUnreadCount: async (userId: string): Promise<number> => {
    return prisma.notification.count({
      where: { userId, isRead: false },
    });
  },
};

export default notificationService;
