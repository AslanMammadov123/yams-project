import express from 'express';
import * as companies from '../controllers/companyAdminController.js';
import { adminCompanyRules } from '../middleware/companyValidation.js';
import { formToken, verifyToken } from '../middleware/member2Csrf.js';

const router = express.Router();

router.use(formToken);

router.get('/', companies.list);
router.get('/new', companies.showAdd);
router.post('/', verifyToken, adminCompanyRules, companies.save);
router.get('/:id/edit', companies.showEdit);
router.post('/:id', verifyToken, adminCompanyRules, companies.save);
router.post('/:id/delete', verifyToken, companies.remove);

export default router;
