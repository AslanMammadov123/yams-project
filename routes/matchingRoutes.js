import express from 'express';
import * as matching from '../controllers/matchingController.js';

// Mount under the team's role-protected admin router.
const router = express.Router();
router.get('/', matching.show);
router.post('/generate', matching.generate);
router.post('/add', matching.add);
router.post('/remove', matching.remove);
router.post('/approve', matching.approve);
export default router;
