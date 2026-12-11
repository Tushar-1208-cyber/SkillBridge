import prisma from '../prisma/client';
import logger from '../utils/logger';

export const creditService = {
  // 1. Allot welcome bonus on user creation
  addWelcomeBonus: async (userId: string, tx?: any) => {
    const db = tx || prisma;
    const amount = 100;
    
    const user = await db.user.update({
      where: { id: userId },
      data: { creditBalance: { increment: amount } },
    });

    await db.creditTransaction.create({
      data: {
        userId,
        amount,
        type: 'BONUS',
        reason: 'Welcome bonus on signup',
        balanceAfter: user.creditBalance,
      },
    });

    logger.info(`Allotted 100 welcome credits to user ${userId}`);
    return user;
  },

  // 2. Check if a learner has enough credits to book
  canBookSession: async (learnerId: string, cost = 50): Promise<boolean> => {
    const user = await prisma.user.findUnique({
      where: { id: learnerId },
      select: { creditBalance: true },
    });
    return user && user.creditBalance >= cost;
  },

  // 3. Hold credits in escrow when a session is CONFIRMED
  holdEscrow: async (sessionId: string) => {
    const session = await prisma.session.findUnique({
      where: { id: sessionId },
      include: { learner: true },
    });

    if (!session) throw new Error('Session not found');
    if (session.learner.creditBalance < session.creditCost) {
      throw new Error('Learner has insufficient balance');
    }

    // Deduct from learner immediately when CONFIRMED
    await prisma.$transaction(async (tx) => {
      const updatedLearner = await tx.user.update({
        where: { id: session.learnerId },
        data: { creditBalance: { decrement: session.creditCost } },
      });

      await tx.creditTransaction.create({
        data: {
          userId: session.learnerId,
          amount: -session.creditCost,
          type: 'SPENT',
          reason: `Escrow hold for Session: ${session.id}`,
          relatedSession: session.id,
          balanceAfter: updatedLearner.creditBalance,
        },
      });
    });

    logger.info(`Credits ${session.creditCost} held in escrow for session ${sessionId}`);
  },

  // 4. Release held credits to teacher when session is COMPLETED
  releaseEscrowToTeacher: async (sessionId: string) => {
    const session = await prisma.session.findUnique({
      where: { id: sessionId },
    });

    if (!session) throw new Error('Session not found');

    // Verify daily earning cap: max 200 credits in the last 24 hours
    const oneDayAgo = new Date(Date.now() - 24 * 60 * 60 * 1000);
    const dailyEarnings = await prisma.creditTransaction.aggregate({
      where: {
        userId: session.teacherId,
        type: 'EARNED',
        createdAt: { gte: oneDayAgo },
      },
      _sum: { amount: true },
    });

    const totalEarnedLast24h = dailyEarnings._sum.amount || 0;
    const dailyCap = 200;

    if (totalEarnedLast24h >= dailyCap) {
      logger.warn(`Teacher ${session.teacherId} hit daily earning cap. Escrow absorbed by system.`);
      return;
    }

    // Release to teacher
    await prisma.$transaction(async (tx) => {
      const updatedTeacher = await tx.user.update({
        where: { id: session.teacherId },
        data: { creditBalance: { increment: session.creditCost } },
      });

      await tx.creditTransaction.create({
        data: {
          userId: session.teacherId,
          amount: session.creditCost,
          type: 'EARNED',
          reason: `Session taught: ${session.id}`,
          relatedSession: session.id,
          balanceAfter: updatedTeacher.creditBalance,
        },
      });
    });

    logger.info(`Escrow credits released to teacher ${session.teacherId} for session ${sessionId}`);
  },

  // 5. Refund escrow credits if a session is CANCELLED
  refundLearner: async (sessionId: string, wasEscrowDeducted = false) => {
    const session = await prisma.session.findUnique({
      where: { id: sessionId },
    });

    if (!session) throw new Error('Session not found');

    // Only refund if credits were actually taken into escrow
    if (!wasEscrowDeducted) {
      logger.info(`No escrow refund needed for session ${sessionId} (was not confirmed)`);
      return;
    }

    // Check cancellation timing (refund rule: partial refund if cancelled within 1hr)
    const timeToSession = session.scheduledAt.getTime() - Date.now();
    const oneHourMs = 60 * 60 * 1000;
    
    let refundAmount = session.creditCost;
    let isPartialRefund = false;

    if (timeToSession > 0 && timeToSession < oneHourMs) {
      refundAmount = Math.round(session.creditCost * 0.5); // 50% refund
      isPartialRefund = true;
    }

    await prisma.$transaction(async (tx) => {
      // Refund to learner
      const updatedLearner = await tx.user.update({
        where: { id: session.learnerId },
        data: { creditBalance: { increment: refundAmount } },
      });

      await tx.creditTransaction.create({
        data: {
          userId: session.learnerId,
          amount: refundAmount,
          type: 'REFUND',
          reason: `Refund for session cancelled: ${session.id} ${isPartialRefund ? '(Late cancel fee)' : ''}`,
          relatedSession: session.id,
          balanceAfter: updatedLearner.creditBalance,
        },
      });

      // If partial refund, remaining goes to teacher
      if (isPartialRefund) {
        const remaining = session.creditCost - refundAmount;
        const updatedTeacher = await tx.user.update({
          where: { id: session.teacherId },
          data: { creditBalance: { increment: remaining } },
        });

        await tx.creditTransaction.create({
          data: {
            userId: session.teacherId,
            amount: remaining,
            type: 'EARNED',
            reason: `Late cancellation compensation for session: ${session.id}`,
            relatedSession: session.id,
            balanceAfter: updatedTeacher.creditBalance,
          },
        });
      }
    });

    logger.info(`Processed refund for session ${sessionId}. Refund amount: ${refundAmount}`);
  },
};

export default creditService;
export { creditService as CreditService };
