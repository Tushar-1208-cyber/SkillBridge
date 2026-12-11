import { Router } from 'express';
import { matchController } from '../controllers/match.controller';
import { authenticateJWT } from '../middleware/auth.middleware';

const router = Router();

// All protected
router.use(authenticateJWT);

router.get('/', matchController.getMatches);
router.get('/:userId', matchController.getMatchBreakdown);
router.post('/refresh', matchController.refreshMatches);

export default router;
