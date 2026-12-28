// Departman ve sektör CRUD işlemleri aynı: tek controller, iki kez kullanılır
import { validationResult } from 'express-validator';

export default function lookupController(Model, { path, title, label }) {
  const base = `/admin/${path}`;

  async function renderPage(res, { errors = {}, old = {}, editId = null, status = 200 } = {}) {
    const items = await Model.findAll();
    res.status(status).render('admin/lookup', { title, label, base, items, errors, old, editId });
  }

  function flash(req, type, text) {
    req.session.flash = { type, text };
  }

  async function list(req, res) {
    await renderPage(res);
  }

  async function showEdit(req, res) {
    const item = await Model.findById(req.params.id);
    if (!item) return res.redirect(base);
    await renderPage(res, { editId: item.id, old: { name: item.name } });
  }

  async function save(req, res) {
    const id = req.params.id ? Number(req.params.id) : null;
    const name = String((req.body || {}).name || '').trim();
    const error = validationResult(req).array()[0]?.msg;

    if (error) {
      return renderPage(res, { errors: { name: error }, old: { name }, editId: id, status: 400 });
    }

    try {
      if (id) await Model.update(id, name);
      else await Model.create(name);
    } catch (err) {
      if (err.code !== 'ER_DUP_ENTRY') throw err;
      return renderPage(res, {
        errors: { name: 'This name is already registered.' }, old: { name }, editId: id, status: 400
      });
    }

    flash(req, 'success', id ? `${label} is updated.` : `${label} is added.`);
    res.redirect(base);
  }

  async function remove(req, res) {
    try {
      await Model.remove(req.params.id);
      flash(req, 'success', `${label} is deleted.`);
    } catch (err) {
      if (err.code !== 'ER_ROW_IS_REFERENCED_2') throw err;
      flash(req, 'danger', `${label} can not be deleted while in use.`);
    }
    res.redirect(base);
  }

  return { list, showEdit, save, remove };
}
