import express from 'express';
import { 
  generateCaption, 
  generateSummary,
  beautifyStory,
  planTrip
} from '../controllers/aiController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

router.post('/caption', protect, generateCaption);
router.post('/summary', protect, generateSummary);
router.post('/beautify', protect, beautifyStory);
router.post('/plan', protect, planTrip);

export default router;
