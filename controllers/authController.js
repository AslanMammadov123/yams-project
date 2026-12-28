import bcrypt from 'bcrypt';
import { validationResult } from 'express-validator';
import * as User from '../models/userModel.js';

export function showLogin(req, res) {
  if (req.session.user) return res.redirect('/');
  res.render('login', { title: 'Login', errors: {}, old: {} });
}

export async function login(req, res, next) {
  const body = req.body || {};
  const email = String(body.email || '').trim().toLowerCase();
  const password = String(body.password || '');

  const errors = {};
  for (const e of validationResult(req).array({ onlyFirstError: true })) {
    errors[e.path] = e.msg;
  }

  const fail = () => res.status(400).render('login', { title: 'Login', errors, old: { email } });
  if (Object.keys(errors).length) return fail();

  const user = await User.findByEmail(email);
  const match = user && await bcrypt.compare(password, user.password_hash);
  if (!match) {
    errors.form = 'Wrong e-mail or password.';
    return fail();
  }

  req.session.regenerate((err) => {
    if (err) return next(err);
    req.session.user = { id: user.id, role: user.role, name: user.name };
    res.redirect('/');
  });
}

export function logout(req, res, next) {
  req.session.destroy((err) => {
    if (err) return next(err);
    res.clearCookie('connect.sid');
    res.redirect('/login');
  });
}
