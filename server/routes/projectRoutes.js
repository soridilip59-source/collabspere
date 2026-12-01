import express from 'express';
import {
  createProject,
  getProjects,
  getProjectById,
  updateProject,
  deleteProject,
  addProjectMember,
  removeProjectMember,
  enablePublicSharing,
  disablePublicSharing,
} from '../controllers/projectController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

router.use(protect);

router.route('/').post(createProject).get(getProjects);
router
  .route('/:id')
  .get(getProjectById)
  .put(updateProject)
  .delete(deleteProject);

router.post('/:id/members', addProjectMember);
router.delete('/:id/members/:userId', removeProjectMember);
router.route('/:id/share').post(enablePublicSharing).delete(disablePublicSharing);

export default router;
