import { validationResult } from 'express-validator';
import * as Student from '../models/studentModel.js';

export async function list(req, res) {
  const students = await Student.findAll();
  res.render('admin/students', { title: 'Student Evaluation', students });
}

export async function showForm(req, res) {
  const student = await Student.findById(req.params.id);
  if (!student) return res.redirect('/admin/students');
  res.render('admin/evaluate', {
    title: 'Evaluate',
    student,
    errors: {},
    old: { score: student.evaluation_score ?? '' }
  });
}

export async function save(req, res) {
  const student = await Student.findById(req.params.id);
  if (!student) return res.redirect('/admin/students');

  const raw = String((req.body || {}).score || '').trim();

  const result = validationResult(req);
  if (!result.isEmpty()) {
    return res.status(400).render('admin/evaluate', {
      title: 'Evaluate',
      student,
      errors: { score: result.array()[0].msg },
      old: { score: raw }
    });
  }

  await Student.setScore(student.id, Number(raw));
  req.session.flash = { type: 'success', text: 'Score saved' };
  res.redirect('/admin/students');
}
