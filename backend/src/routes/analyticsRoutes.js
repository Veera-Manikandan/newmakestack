import { Router } from 'express';
import { analytics } from '../controllers/analyticsController.js';
import { protect, allowRoles } from '../middleware/auth.js';
const router = Router();
router.get('/', protect, allowRoles('Admin','Manager','Employee'), analytics);
export default router;
