import express from 'express';
import {
  explainContent,
  improveNote,
  generateDocs,
  generateReadme,
} from '../controllers/geminiController.js';
import { protect } from '../middleware/authMiddleware.js';
import { aiLimiter } from '../middleware/rateLimitMiddleware.js';

const router = express.Router();

router.use(protect, aiLimiter);

router.post('/explain', explainContent);
router.post('/improve', improveNote);
router.post('/docs', generateDocs);
router.post('/readme', generateReadme);

export default router;
