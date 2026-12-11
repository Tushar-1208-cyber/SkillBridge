import { Router } from 'express';
import { userController } from '../controllers/user.controller';
import { authenticateJWT } from '../middleware/auth.middleware';
import { upload } from '../middleware/upload.middleware';

const router = Router();

// Routes
router.get('/search', userController.searchUsers);
router.get('/me', authenticateJWT, userController.getProfile);
router.put('/me', authenticateJWT, userController.updateProfile);
router.post('/me/avatar', authenticateJWT, upload.single('avatar'), userController.uploadAvatar);
router.get('/:username', userController.getPublicProfile);

export default router;
