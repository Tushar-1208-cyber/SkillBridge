import { Router } from 'express';
import { creditController } from '../controllers/credit.controller';
import { authenticateJWT } from '../middleware/auth.middleware';

const router = Router();

// All protected
router.use(authenticateJWT);

router.get('/balance', creditController.getBalance);
router.get('/transactions', creditController.getTransactions);
router.get('/stats', creditController.getStats);

export default router;
