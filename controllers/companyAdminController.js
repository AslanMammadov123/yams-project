import bcrypt from 'bcrypt';
import * as Company from '../models/companyModel.js';
import { SALT_ROUNDS } from '../config/constants.js';
import { readForm, toForm, readErrors, getOptions, checkPreferences } from './companyForm.js';

const BASE = '/admin/companies';

async function renderForm(res, { form, company = null, errors = {}, status = 200 }) {
  res.status(status).render('admin/company-form', {
    title: company ? 'Edit Company' : 'Add Company',
    action: company ? `${BASE}/${company.id}` : BASE,
    hasAccount: Boolean(company?.user_id),
    form,
    errors,
    ...(await getOptions())
  });
}

export async function list(req, res) {
  const companies = await Company.findAll();
  res.render('admin/companies', { title: 'Companies', companies });
}

export async function showAdd(req, res) {
  await renderForm(res, { form: { ...readForm(), quota: '0' } });
}

export async function showEdit(req, res) {
  const company = await Company.findById(req.params.id);
  if (!company) return res.redirect(BASE);
  await renderForm(res, { company, form: toForm(company) });
}

export async function save(req, res) {
  const company = req.params.id ? await Company.findById(req.params.id) : null;
  if (req.params.id && !company) return res.redirect(BASE);

  const errors = readErrors(req);
  const form = readForm(req.body);
  const password = typeof req.body.password === 'string' ? req.body.password : '';
  await checkPreferences(form, errors, company?.id);

  if (company?.user_id) {
    if (!form.representative) errors.representative = 'Representative name is required.';
    if (!form.email) errors.email = 'E-mail is required.';
  } else if ((form.email || form.representative) && !password) {
    errors.password = 'Password is required for a new account.';
  }

  if (Object.keys(errors).length) {
    return renderForm(res, { company, form, errors, status: 400 });
  }

  try {
    const passwordHash = password ? await bcrypt.hash(password, SALT_ROUNDS) : null;
    if (company) await Company.update(company, form, passwordHash);
    else await Company.create(form, passwordHash);
  } catch (err) {
    if (err.code !== 'ER_DUP_ENTRY') throw err;
    return renderForm(res, {
      company, form, errors: { form: 'This company name or e-mail is already registered.' }, status: 409
    });
  }

  req.session.flash = { type: 'success', text: company ? 'Company is updated.' : 'Company is added.' };
  res.redirect(BASE);
}

export async function remove(req, res) {
  const company = await Company.findById(req.params.id);
  if (company) {
    await Company.remove(company);
    req.session.flash = { type: 'success', text: 'Company is deleted.' };
  }
  res.redirect(BASE);
}
