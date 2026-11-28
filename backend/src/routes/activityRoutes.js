import { Router } from 'express';
import { listActivities } from '../controllers/activityController.js';
import { protect, allowRoles } from '../middleware/auth.js';
const router = Router();
router.get('/', protect, allowRoles('Admin','Manager'), listActivities);
export default router;
