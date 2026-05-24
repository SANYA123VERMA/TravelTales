import express from 'express';
import { 
  getUserProfile, 
  updateUserProfile, 
  getUserFavorites,
  followUser,
  getLeaderboard
} from '../controllers/userController.js';
import { protect } from '../middleware/authMiddleware.js';
import { upload } from '../middleware/uploadMiddleware.js';

const router = express.Router();

// Specific routes first to avoid matching them as username parameter
router.get('/profile/leaderboard', getLeaderboard);
router.get('/profile/favorites', protect, getUserFavorites);
router.put('/profile', protect, upload.single('profileImage'), updateUserProfile);

router.post('/:id/follow', protect, followUser);

// Dynamic routes last
router.get('/:username', getUserProfile);

export default router;
