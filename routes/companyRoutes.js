import express from 'express';
import * as company from '../controllers/companyController.js';
import { registerRules, profileRules, preferenceRules } from '../middleware/companyValidation.js';
import { requireRole } from '../middleware/auth.js';
import { formToken, verifyToken } from '../middleware/member2Csrf.js';

const router = express.Router();
const companyOnly = [requireRole('company'), company.loadCompany];

router.use(formToken);

router.get('/register', company.showRegister);
router.post('/register', verifyToken, registerRules, company.register);

router.get('/profile', companyOnly, company.showProfile);
router.post('/profile', companyOnly, verifyToken, profileRules, company.saveProfile);

router.get('/preferences', companyOnly, company.showPreferences);
router.post('/preferences', companyOnly, verifyToken, preferenceRules, company.savePreferences);

router.get('/students', companyOnly, company.showStudents);
router.get('/students/:studentId/cv', companyOnly, company.downloadCv);

export default router;
