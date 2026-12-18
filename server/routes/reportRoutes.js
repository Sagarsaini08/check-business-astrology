import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import {
  createReport,
  deleteReport,
  getReportById,
  getReports,
  lookupLocation,
} from '../controllers/reportController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = Router();

const generationLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 15,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: 'Consultation generation rate limit reached. Please try again in a few minutes.',
  },
});

router.use(protect);

router.post('/geocode', lookupLocation);
router.get('/', getReports);
router.post('/', generationLimiter, createReport);
router.get('/:id', getReportById);
router.delete('/:id', deleteReport);

export default router;
