import { Router } from 'express';
import { reviewController } from '../controllers/review.controller';
import { authenticateJWT } from '../middleware/auth.middleware';
import { validateRequest } from '../middleware/validate.middleware';
import { createReviewSchema } from '../validators/review.validator';

const router = Router();

// Public route to view reviews
router.get('/user/:userId', reviewController.getUserReviews);

// Protected route to leave reviews
router.post('/session/:sessionId', authenticateJWT, validateRequest(createReviewSchema), reviewController.createReview);

export default router;
