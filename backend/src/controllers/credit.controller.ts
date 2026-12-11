import { Request, Response, NextFunction } from 'express';
import prisma from '../prisma/client';
import apiResponse from '../utils/apiResponse';

export const creditController = {
  // 1. GET /balance
  getBalance: async (req: Request, res: Response, next: NextFunction) => {
    const userId = (req as any).user.userId;
    try {
      const user = await prisma.user.findUnique({
        where: { id: userId },
        select: { creditBalance: true },
      });

      if (!user) {
        return apiResponse.error(res, 'User not found', null, 404);
      }

      return apiResponse.success(res, 'Credit balance retrieved successfully', {
        creditBalance: user.creditBalance,
      });
    } catch (error) {
      next(error);
    }
  },

  // 2. GET /transactions
  getTransactions: async (req: Request, res: Response, next: NextFunction) => {
    const userId = (req as any).user.userId;
    const { type } = req.query;
    const page = parseInt(req.query.page as string, 10) || 1;
    const limit = parseInt(req.query.limit as string, 10) || 10;
    const skip = (page - 1) * limit;

    try {
      let filter: any = { userId };
      
      if (type) {
        filter.type = (type as string).toUpperCase();
      }

      const transactions = await prisma.creditTransaction.findMany({
        where: filter,
        orderBy: { createdAt: 'desc' },
        skip,
        take: limit,
      });

      const total = await prisma.creditTransaction.count({ where: filter });

      return apiResponse.paginated(res, 'Transactions retrieved successfully', transactions, page, limit, total);
    } catch (error) {
      next(error);
    }
  },

  // 3. GET /stats
  getStats: async (req: Request, res: Response, next: NextFunction) => {
    const userId = (req as any).user.userId;
    try {
      // Aggregate transactions in the last 4 weeks
      const fourWeeksAgo = new Date(Date.now() - 4 * 7 * 24 * 60 * 60 * 1000);
      
      const transactions = await prisma.creditTransaction.findMany({
        where: {
          userId,
          createdAt: { gte: fourWeeksAgo },
        },
        orderBy: { createdAt: 'asc' },
      });

      // Group transactions into 4 weekly buckets
      const stats = [
        { name: 'Week 1', earned: 0, spent: 0 },
        { name: 'Week 2', earned: 0, spent: 0 },
        { name: 'Week 3', earned: 0, spent: 0 },
        { name: 'Week 4', earned: 0, spent: 0 },
      ];

      const now = Date.now();
      const oneWeekMs = 7 * 24 * 60 * 60 * 1000;

      transactions.forEach((tx) => {
        const timeDiff = now - tx.createdAt.getTime();
        const weekIndex = Math.min(Math.floor(timeDiff / oneWeekMs), 3); // 0 to 3 index (representing past weeks)
        
        // Reverse order so week index 3 is Week 1 (oldest) and index 0 is Week 4 (newest)
        const statBucket = stats[3 - weekIndex];
        
        if (tx.amount > 0) {
          statBucket.earned += tx.amount;
        } else {
          statBucket.spent += Math.abs(tx.amount);
        }
      });

      // Calculate lifetime summaries
      const summary = await prisma.creditTransaction.groupBy({
        by: ['type'],
        where: { userId },
        _sum: { amount: true },
      });

      let totalEarned = 0;
      let totalSpent = 0;

      summary.forEach((sum) => {
        if (sum.type === 'EARNED' || sum.type === 'BONUS') {
          totalEarned += sum._sum.amount || 0;
        } else if (sum.type === 'SPENT') {
          totalSpent += Math.abs(sum._sum.amount || 0);
        }
      });

      return apiResponse.success(res, 'Weekly transactional stats fetched successfully', {
        stats,
        summary: {
          totalEarned,
          totalSpent,
        },
      });
    } catch (error) {
      next(error);
    }
  },
};

export default creditController;
