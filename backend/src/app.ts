import express from 'express';
import http from 'http';
import { Server } from 'socket.io';
import helmet from 'helmet';
import morgan from 'morgan';
import path from 'path';
import dotenv from 'dotenv';

// Load environment variables early
dotenv.config();

import corsOptions from './config/cors.config';
import passport from './config/passport.config';
import { connectRedis } from './services/redis.service';
import handleSocketConnections from './socket/socket.handler';
import { generalApiLimiter } from './middleware/rateLimit.middleware';
import errorHandler from './middleware/errorHandler.middleware';
import logger from './utils/logger';

// Import routes
import authRoutes from './routes/auth.routes';
import userRoutes from './routes/user.routes';
import skillRoutes from './routes/skill.routes';
import matchRoutes from './routes/match.routes';
import sessionRoutes from './routes/session.routes';
import messageRoutes from './routes/message.routes';
import creditRoutes from './routes/credit.routes';
import reviewRoutes from './routes/review.routes';
import notificationRoutes from './routes/notification.routes';

const app = express();
const server = http.createServer(app);

// 1. Initialize Socket.io with robust CORS configs
const io = new Server(server, {
  cors: {
    origin: process.env.FRONTEND_URL || 'http://localhost:3000',
    methods: ['GET', 'POST'],
    credentials: true,
  },
});

const PORT = parseInt(process.env.PORT || '5000', 10);

// 2. Setup Security & Utilities Middlewares
app.use(helmet({
  crossOriginResourcePolicy: { policy: 'cross-origin' }, // Essential for serving avatars
}));
app.use(morgan('dev'));
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Set CORS middleware manually or via package
import cors from 'cors';
app.use(cors(corsOptions));

// 3. Initialize Passport
app.use(passport.initialize());

// Apply rate limiter generally
app.use('/api/', generalApiLimiter);

// 4. Serve uploads folder statically for avatar uploads fallback
const publicUploads = path.join(__dirname, '..', 'public');
app.use('/uploads', express.static(path.join(publicUploads, 'uploads')));

// 5. Mount API Routes
app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/skills', skillRoutes);
app.use('/api/matches', matchRoutes);
app.use('/api/sessions', sessionRoutes);
app.use('/api/messages', messageRoutes);
app.use('/api/credits', creditRoutes);
app.use('/api/reviews', reviewRoutes);
app.use('/api/notifications', notificationRoutes);

// Base verification route
app.get('/health', (req, res) => {
  res.status(200).json({ success: true, status: 'healthy', timestamp: new Date() });
});

// 6. Global Error Handling Middleware
app.use(errorHandler);

// 7. Start Sockets & Services
handleSocketConnections(io);

const startServer = async () => {
  // Connect to cache layer
  await connectRedis();
  
  server.listen(PORT, '0.0.0.0', () => {
    logger.info(`SkillBridge backend running in [${process.env.NODE_ENV}] mode on port ${PORT}`);
  });
};

startServer().catch((error) => {
  logger.error(`Critical server initialization crash: ${error.message}`);
});

export default app;
