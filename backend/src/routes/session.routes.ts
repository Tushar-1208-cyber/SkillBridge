import { Router } from 'express';
import { sessionController } from '../controllers/session.controller';
import { authenticateJWT } from '../middleware/auth.middleware';
import { validateRequest } from '../middleware/validate.middleware';
import { createSessionSchema, cancelSessionSchema } from '../validators/session.validator';

const router = Router();

// All protected
router.use(authenticateJWT);

router.get('/', sessionController.getSessions);
router.post('/', validateRequest(createSessionSchema), sessionController.createSessionRequest);
router.get('/:id', sessionController.getSessionById);

router.put('/:id/confirm', sessionController.confirmSession);
router.put('/:id/cancel', validateRequest(cancelSessionSchema), sessionController.cancelSession);
router.put('/:id/start', sessionController.startSession);
router.put('/:id/complete', sessionController.completeSession);

router.post('/:id/room', sessionController.createRoom);
router.get('/:id/room', sessionController.getRoom);

export default router;
