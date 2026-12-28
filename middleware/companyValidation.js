import { body } from 'express-validator';
import { LANGUAGES, getSectorIds } from './member2Rules.js';

const validIds = ids =>
  new Set(ids).size === ids.length &&
  ids.every(id => typeof id === 'string' && /^[1-9]\d{0,8}$/.test(id));

const validPassword = value => value.length >= 8 && Buffer.byteLength(value, 'utf8') <= 72;

const passwordMessage = 'Password must be at least 8 characters and at most 72 UTF-8 bytes.';

const companyNameRule = body('name')
  .isString().bail().trim().isLength({ min: 2, max: 120 })
  .withMessage('Company name must be between 2 and 120 characters.');

const representativeRule = body('representative')
  .isString().bail().trim().isLength({ min: 2, max: 60 })
  .withMessage('Representative name must be between 2 and 60 characters.');

const emailRule = body('email')
  .isString().bail().trim().isEmail().isLength({ max: 120 })
  .withMessage('Enter a valid e-mail address.');

export const registerRules = [
  companyNameRule,
  representativeRule,
  emailRule,
  body('password').isString().bail().custom(validPassword).withMessage(passwordMessage)
];

const infoRules = [
  companyNameRule,
  body('language').isString().bail().isIn(LANGUAGES)
    .withMessage('Select an interview language.'),
  body('description').isString().bail().trim().isLength({ max: 2000 })
    .withMessage('Description can be at most 2000 characters.')
];

export const profileRules = [...infoRules, representativeRule];

export const preferenceRules = [
  body('quota').isString().bail().trim().isInt({ min: 0, max: 1000 })
    .withMessage('Quota must be a whole number between 0 and 1000.'),
  body('minCgpa')
    .custom(value => value === '' ||
      (typeof value === 'string' && /^\d(\.\d{1,2})?$/.test(value) && Number(value) <= 4))
    .withMessage('Minimum CGPA must be between 0 and 4, with at most two decimal places.'),
  body('departmentIds').custom(value => validIds(getSectorIds(value)))
    .withMessage('Select valid departments.'),
  body('sectorIds').custom(value => {
    const ids = getSectorIds(value);
    return ids.length > 0 && validIds(ids);
  }).withMessage('Select at least one sector.')
];

export const adminCompanyRules = [
  ...infoRules,
  ...preferenceRules,
  body('representative').custom((value, { req }) => {
    if (!req.body.email && !req.body.password) return true;
    return typeof value === 'string' && value.trim().length >= 2 && value.trim().length <= 60;
  }).withMessage('Representative name must be between 2 and 60 characters.'),
  body('email').custom((value, { req }) => {
    if (!value && !req.body.representative && !req.body.password) return true;
    return typeof value === 'string' && value.trim().length <= 120 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim());
  }).withMessage('Enter a valid e-mail address.'),
  body('password').custom(value => !value || (typeof value === 'string' && validPassword(value)))
    .withMessage(passwordMessage)
];
