import { validationResult } from 'express-validator';
import * as Company from '../models/companyModel.js';
import { Department, Sector } from '../models/lookupModel.js';
import { LANGUAGES, getSectorIds } from '../middleware/member2Rules.js';

const text = value => (typeof value === 'string' ? value.trim() : '');

const ids = value => getSectorIds(value).filter(id => typeof id === 'string');

export function readForm(body = {}) {
  return {
    name: text(body.name),
    representative: text(body.representative),
    email: text(body.email).toLowerCase(),
    language: text(body.language),
    description: text(body.description),
    quota: text(body.quota),
    minCgpa: text(body.minCgpa),
    departmentIds: ids(body.departmentIds),
    sectorIds: ids(body.sectorIds)
  };
}

export function toForm(company) {
  return {
    name: company.name,
    representative: company.representative || '',
    email: company.email || '',
    language: company.interview_language || '',
    description: company.description || '',
    quota: String(company.quota),
    minCgpa: company.min_cgpa ?? '',
    departmentIds: company.departmentIds,
    sectorIds: company.sectorIds
  };
}

export function readErrors(req) {
  const errors = {};
  for (const error of validationResult(req).array({ onlyFirstError: true })) {
    errors[error.path] = error.msg;
  }
  return errors;
}

export async function getOptions() {
  const [departments, sectors] = await Promise.all([Department.findAll(), Sector.findAll()]);
  return { departments, sectors, languages: LANGUAGES };
}

export async function checkPreferences(form, errors, companyId) {
  const { departments, sectors } = await getOptions();
  const exists = (rows, id) => rows.some(row => String(row.id) === id);

  if (!form.departmentIds.every(id => exists(departments, id))) {
    errors.departmentIds = 'One or more selected departments do not exist.';
  }
  if (!form.sectorIds.every(id => exists(sectors, id))) {
    errors.sectorIds = 'One or more selected sectors do not exist.';
  }
  if (companyId && !errors.quota) {
    const approved = await Company.countApproved(companyId);
    if (Number(form.quota) < approved) {
      errors.quota = `Quota cannot be lower than the ${approved} approved matches.`;
    }
  }
}
