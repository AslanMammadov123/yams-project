import { body } from 'express-validator';

// Kurallar route'ta çalışır, sonuç controller'da validationResult(req) ile okunur
export const loginRules = [
  body('email').trim().isEmail().withMessage('Please enter a valid e-mail address.'),
  body('password').notEmpty().withMessage('Password is required.')
];

export const nameRules = (label) => [
  body('name').trim().isLength({ min: 2, max: 100 })
    .withMessage(`${label} name must be between 2 and 100 characters.`)
];

export const scoreRules = [
  body('score').trim().isInt({ min: 0, max: 100 })
    .withMessage('Score must be an integer between 0 and 100.')
];
