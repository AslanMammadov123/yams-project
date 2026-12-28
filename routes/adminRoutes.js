import express from 'express';
import lookupController from '../controllers/lookupController.js';
import * as evaluation from '../controllers/evaluationController.js';
import { Department, Sector } from '../models/lookupModel.js';
import { nameRules, scoreRules } from '../middleware/validators.js';
import matchingRoutes from './matchingRoutes.js';
import companyAdminRoutes from './companyAdminRoutes.js';

const router = express.Router();

router.use('/matching', matchingRoutes);
router.use('/companies', companyAdminRoutes);

router.get('/', (req, res) => res.render('admin/dashboard', { title: 'Administration' }));

const resources = [
  [Department, { path: 'departments', title: 'Departments', label: 'Department' }],
  [Sector, { path: 'sectors', title: 'Sectors', label: 'Sector' }]
];

for (const [Model, options] of resources) {
  const c = lookupController(Model, options);
  const p = `/${options.path}`;
  router.get(p, c.list);
  router.post(p, nameRules(options.label), c.save);
  router.get(`${p}/:id/edit`, c.showEdit);
  router.post(`${p}/:id`, nameRules(options.label), c.save);
  router.post(`${p}/:id/delete`, c.remove);
}

router.get('/students', evaluation.list);
router.get('/students/:id', evaluation.showForm);
router.post('/students/:id', scoreRules, evaluation.save);

export default router;
