import { Router } from 'express';
import { skillController } from '../controllers/skill.controller';
import { authenticateJWT } from '../middleware/auth.middleware';

const router = Router();

// Global routes
router.get('/', skillController.getAllSkills);

// Protected routes
router.post('/me/offered', authenticateJWT, skillController.addOfferedSkill);
router.delete('/me/offered/:skillId', authenticateJWT, skillController.removeOfferedSkill);

router.post('/me/wanted', authenticateJWT, skillController.addWantedSkill);
router.delete('/me/wanted/:skillId', authenticateJWT, skillController.removeWantedSkill);

export default router;
