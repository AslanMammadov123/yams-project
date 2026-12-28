import express from 'express';
import * as auth from '../controllers/authController.js';
import { loginRules } from '../middleware/validators.js';

const router = express.Router();

router.get('/login', auth.showLogin);
router.post('/login', loginRules, auth.login);
router.post('/logout', auth.logout);

export default router;
