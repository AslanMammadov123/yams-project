import bcrypt from 'bcrypt';
import path from 'node:path';
import * as Company from '../models/companyModel.js';
import { SALT_ROUNDS } from '../config/constants.js';
import { uploadDir } from '../middleware/member2Upload.js';
import { readForm, toForm, readErrors, getOptions, checkPreferences } from './companyForm.js';

const CV_NAME = /^[a-f0-9-]{36}\.pdf$/i;

function notFound(res, message) {
  res.status(404).render('error', { title: '404', message });
}

export async function loadCompany(req, res, next) {
  const company = await Company.findByUserId(req.session.user.id);
  if (!company) return notFound(res, 'Company not found.');
  req.company = company;
  next();
}

function renderRegister(res, form = readForm(), errors = {}, status = 200) {
  res.status(status).render('company/register', { title: 'Company Registration', form, errors });
}

export function showRegister(req, res) {
  if (req.session.user) return res.redirect('/');
  renderRegister(res);
}

export async function register(req, res) {
  if (req.session.user) return res.redirect('/');
  const errors = readErrors(req);
  const form = readForm(req.body);
  if (Object.keys(errors).length) return renderRegister(res, form, errors, 400);

  try {
    const passwordHash = await bcrypt.hash(req.body.password, SALT_ROUNDS);
    await Company.register(form, passwordHash);
  } catch (err) {
    if (err.code !== 'ER_DUP_ENTRY') throw err;
    return renderRegister(res, form, { form: 'This company name or e-mail is already registered.' }, 409);
  }

  req.session.flash = { type: 'success', text: 'Registration completed. You can log in now.' };
  res.redirect('/login');
}

async function renderProfile(res, form, errors = {}, status = 200) {
  res.status(status).render('company/profile', {
    title: 'Company Profile', form, errors, ...(await getOptions())
  });
}

export async function showProfile(req, res) {
  await renderProfile(res, toForm(req.company));
}

export async function saveProfile(req, res) {
  const errors = readErrors(req);
  const form = { ...readForm(req.body), email: req.company.email };
  if (Object.keys(errors).length) return renderProfile(res, form, errors, 400);

  try {
    await Company.updateProfile(req.company, form);
  } catch (err) {
    if (err.code !== 'ER_DUP_ENTRY') throw err;
    return renderProfile(res, form, { name: 'This company name is already registered.' }, 409);
  }

  req.session.user.name = form.representative;
  req.session.flash = { type: 'success', text: 'Profile saved.' };
  res.redirect('/company/profile');
}

async function renderPreferences(res, form, errors = {}, status = 200) {
  res.status(status).render('company/preferences', {
    title: 'Interview Preferences', form, errors, ...(await getOptions())
  });
}

export async function showPreferences(req, res) {
  await renderPreferences(res, toForm(req.company));
}

export async function savePreferences(req, res) {
  const errors = readErrors(req);
  const form = readForm(req.body);
  await checkPreferences(form, errors, req.company.id);
  if (Object.keys(errors).length) return renderPreferences(res, form, errors, 400);

  await Company.updatePreferences(req.company.id, form);
  req.session.flash = { type: 'success', text: 'Preferences saved.' };
  res.redirect('/company/preferences');
}

export async function showStudents(req, res) {
  const students = await Company.findMatchedStudents(req.company.id);
  res.render('company/students', { title: 'Assigned Students', students });
}

export async function downloadCv(req, res, next) {
  const student = await Company.findMatchedCv(req.company.id, req.params.studentId);
  if (!student || !CV_NAME.test(student.cv_path || '')) return notFound(res, 'CV not found.');

  res.download(
    path.basename(student.cv_path),
    `${student.student_no}-cv.pdf`,
    { root: uploadDir },
    err => {
      if (!err || res.headersSent) return;
      if (err.status === 404 || err.statusCode === 404) return notFound(res, 'CV not found.');
      next(err);
    }
  );
}
