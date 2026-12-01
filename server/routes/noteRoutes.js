import express from 'express';
import {
  createNote,
  getProjectNotes,
  getNoteById,
  updateNote,
  deleteNote,
} from '../controllers/noteController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

router.use(protect);

router.route('/projects/:id/notes').post(createNote).get(getProjectNotes);
router.route('/notes/:id').get(getNoteById).put(updateNote).delete(deleteNote);

export default router;
