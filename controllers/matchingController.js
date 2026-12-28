import * as Matching from '../models/matchingModel.js';

async function renderPage(req, res, error = '') {
  const data = await Matching.getData();
  res.status(error ? 400 : 200).render('admin/matching', {
    ...data, base: req.baseUrl, error, old: req.body || {}
  });
}

export async function show(req, res, next) {
  try {
    await renderPage(req, res);
  } catch (error) {
    next(error);
  }
}

// Each action validates before writing. A returned message means no rows changed.
async function change(req, res, next, action) {
  try {
    const error = await Matching.transaction(async db => {
      const data = await Matching.getData(db);
      if (data.approved) return 'These interviews are already final.';
      return action(db, data);
    });
    if (error) return await renderPage(req, res, error);
    res.redirect(303, req.baseUrl);
  } catch (error) {
    next(error);
  }
}

export function generate(req, res, next) {
  return change(req, res, next, async (db, data) => {
    if (data.total) return 'Suggestions already exist. Edit them before approving.';
    let count = 0;
    for (const company of data.companies) {
      // SQL already ranked the candidates. Take only as many as the quota allows.
      for (const student of company.candidates.slice(0, company.quota)) {
        await Matching.add(db, student.student_id, company.id);
        count++;
      }
    }
    if (!count) return 'No eligible students with an available interview slot.';
  });
}

export function add(req, res, next) {
  return change(req, res, next, async (db, data) => {
    const company = data.companies.find(c => String(c.id) === req.body?.company_id);
    if (!company) return 'Choose a valid company.';
    const student = company.candidates.find(s => String(s.student_id) === req.body?.student_id);
    if (!student) return 'Choose an eligible student.';
    if (company.matches.some(m => m.student_id === student.student_id)) {
      return 'This student is already assigned to this company.';
    }
    if (company.matches.length >= company.quota) return 'This company has no free slots.';
    await Matching.add(db, student.student_id, company.id);
  });
}

export function remove(req, res, next) {
  return change(req, res, next, async (db, data) => {
    const id = req.body?.match_id;
    if (!data.companies.some(c => c.matches.some(m => String(m.id) === id))) {
      return 'That suggestion no longer exists.';
    }
    await Matching.remove(db, id);
  });
}

export function approve(req, res, next) {
  return change(req, res, next, async (db, data) => {
    if (!data.total) return 'There are no suggestions to approve.';
    // Companies or students may have changed their preferences since generation.
    for (const company of data.companies) {
      if (company.matches.length > company.quota) return company.name + ' is over quota.';
      for (const match of company.matches) {
        if (!company.candidates.some(s => s.student_id === match.student_id)) {
          return 'Remove ' + match.name + ' from ' + company.name + ' before approving.';
        }
      }
    }
    await Matching.approve(db);
  });
}
