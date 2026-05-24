import express from 'express';
import { 
  createTale, 
  getTales, 
  getTaleById, 
  updateTale, 
  deleteTale, 
  toggleLikeTale, 
  toggleFavoriteTale,
  getTrendingTales
} from '../controllers/taleController.js';
import { addComment } from '../controllers/commentController.js';
import { protect } from '../middleware/authMiddleware.js';
import { upload } from '../middleware/uploadMiddleware.js';

const router = express.Router();

// General Tales CRUD & Fetching
router.post('/', protect, upload.array('images', 5), createTale);
router.get('/', getTales);
router.get('/trending', getTrendingTales);
router.get('/:id', getTaleById);
router.put('/:id', protect, upload.array('images', 5), updateTale);
router.delete('/:id', protect, deleteTale);

// Interactive Social Toggles
router.post('/:id/like', protect, toggleLikeTale);
router.post('/:id/favorite', protect, toggleFavoriteTale);

// Comments integration
router.post('/:id/comment', protect, addComment);

export default router;
