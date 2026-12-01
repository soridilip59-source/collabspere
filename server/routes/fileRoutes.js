import express from 'express';
import {
  uploadFile,
  getProjectFiles,
  getFilePreview,
  deleteFile,
} from '../controllers/fileController.js';
import { protect } from '../middleware/authMiddleware.js';
import upload from '../middleware/uploadMiddleware.js';

const router = express.Router();

router.use(protect);

router
  .route('/projects/:id/files')
  .post(upload.single('file'), uploadFile)
  .get(getProjectFiles);

router.get('/files/:id/preview', getFilePreview);
router.delete('/files/:id', deleteFile);

export default router;
