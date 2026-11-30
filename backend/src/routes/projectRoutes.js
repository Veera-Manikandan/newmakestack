import { Router } from 'express';
import { listProjects, createProject, updateProject } from '../controllers/projectController.js';
import { protect, allowRoles } from '../middleware/auth.js';
const router = Router();
router.use(protect);
router.get('/', listProjects);
router.post('/', allowRoles('Admin','Manager'), createProject);
router.patch('/:id', allowRoles('Admin','Manager'), updateProject);
export default router;
