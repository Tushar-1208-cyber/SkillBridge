import { Server, Socket } from 'socket.io';
import { verifyAccessToken } from '../utils/generateToken';
import prisma from '../prisma/client';
import logger from '../utils/logger';
import { setSocketIoInstanceForNotifications } from '../services/notification.service';

export const handleSocketConnections = (io: Server) => {
  // Share io instance with notification service to emit dynamic live notifications
  setSocketIoInstanceForNotifications(io);

  io.on('connection', (socket: Socket) => {
    logger.debug(`Socket client connected: ${socket.id}`);
    
    let authenticatedUser: any = null;

    // 1. Authenticate event
    socket.on('authenticate', async (payload: { token: string }) => {
      try {
        if (!payload.token) {
          socket.emit('error', { message: 'Token is required' });
          return;
        }

        const decoded = verifyAccessToken(payload.token);
        const user = await prisma.user.findUnique({
          where: { id: decoded.userId },
          select: { id: true, email: true, username: true, fullName: true },
        });

        if (!user) {
          socket.emit('error', { message: 'Invalid user session' });
          return;
        }

        authenticatedUser = user;
        const personalRoom = `user:${user.id}`;
        socket.join(personalRoom);
        
        socket.emit('authenticated', { user });
        logger.info(`Socket client ${socket.id} authenticated as User: ${user.username} (${user.id})`);
      } catch (err) {
        socket.emit('error', { message: 'Authentication failed: ' + err.message });
        logger.warn(`Socket authentication failed on socket ${socket.id}: ${err.message}`);
      }
    });

    // Helper to ensure authentication for messaging events
    const requireAuth = (callback: Function) => {
      return (...args: any[]) => {
        if (!authenticatedUser) {
          socket.emit('error', { message: 'Unauthorized. Please authenticate first.' });
          return;
        }
        callback(...args);
      };
    };

    // 2. Send Message event
    socket.on('send_message', requireAuth(async (payload: { receiverId: string; content: string }) => {
      const { receiverId, content } = payload;
      try {
        if (!receiverId || !content) {
          socket.emit('error', { message: 'ReceiverId and Content are required' });
          return;
        }

        // Save message to database
        const message = await prisma.message.create({
          data: {
            senderId: authenticatedUser.id,
            receiverId,
            content,
            isRead: false,
          },
          include: {
            sender: {
              select: { id: true, username: true, fullName: true, avatarUrl: true },
            },
          },
        });

        // Emit message to receiver's personal room
        io.to(`user:${receiverId}`).emit('new_message', message);
        // Emit confirmation back to sender's personal room
        io.to(`user:${authenticatedUser.id}`).emit('new_message', message);

        logger.debug(`Socket: ${authenticatedUser.username} sent message to user:${receiverId}`);
      } catch (err) {
        socket.emit('error', { message: 'Message sending failed: ' + err.message });
        logger.error(`Socket send_message error: ${err.message}`);
      }
    }));

    // 3. Typing Start event
    socket.on('typing_start', requireAuth((payload: { receiverId: string }) => {
      const { receiverId } = payload;
      io.to(`user:${receiverId}`).emit('user_typing', {
        fromUserId: authenticatedUser.id,
        fromUsername: authenticatedUser.username,
      });
    }));

    // 4. Typing Stop event
    socket.on('typing_stop', requireAuth((payload: { receiverId: string }) => {
      const { receiverId } = payload;
      io.to(`user:${receiverId}`).emit('user_stop_typing', {
        fromUserId: authenticatedUser.id,
      });
    }));

    // 5. Mark Read event
    socket.on('mark_read', requireAuth(async (payload: { senderId: string }) => {
      const { senderId } = payload;
      try {
        await prisma.message.updateMany({
          where: {
            senderId,
            receiverId: authenticatedUser.id,
            isRead: false,
          },
          data: { isRead: true },
        });

        // Notify original sender that their messages have been read
        io.to(`user:${senderId}`).emit('messages_read', {
          byUserId: authenticatedUser.id,
        });

        logger.debug(`Socket: ${authenticatedUser.username} marked messages from ${senderId} as read.`);
      } catch (err) {
        logger.error(`Socket mark_read error: ${err.message}`);
      }
    }));

    // 6. Join Session Room event
    socket.on('join_session_room', requireAuth((payload: { sessionId: string }) => {
      const { sessionId } = payload;
      const room = `session:${sessionId}`;
      socket.join(room);
      logger.info(`User ${authenticatedUser.username} joined session room: ${room}`);
    }));

    // 7. Leave Session Room event
    socket.on('leave_session_room', requireAuth((payload: { sessionId: string }) => {
      const { sessionId } = payload;
      const room = `session:${sessionId}`;
      socket.leave(room);
      logger.info(`User ${authenticatedUser.username} left session room: ${room}`);
    }));

    // 8. Session Note Update event
    socket.on('session_note_update', requireAuth((payload: { sessionId: string; content: string }) => {
      const { sessionId, content } = payload;
      const room = `session:${sessionId}`;
      
      // Broadcast note to others in the session room
      socket.to(room).emit('note_updated', {
        sessionId,
        content,
        updatedBy: authenticatedUser.id,
      });
    }));

    socket.on('disconnect', () => {
      logger.debug(`Socket client disconnected: ${socket.id}`);
    });
  });
};

export default handleSocketConnections;
