import express from 'express';
import {
  getProjectAnalytics,
  getProjectActivities,
} from '../controllers/activityController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

router.use(protect);

router.get('/projects/:id/analytics', getProjectAnalytics);
router.get('/projects/:id/activities', getProjectActivities);

export default router;
