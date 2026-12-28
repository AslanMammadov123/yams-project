import pool from '../config/db.js';

const SELECT_STUDENT = `
  SELECT u.id, u.name, u.surname, u.email, s.student_no, s.cgpa,
         s.interview_language, s.cv_path, s.evaluation_score, d.name AS department
  FROM students s
  JOIN users u ON u.id = s.user_id
  JOIN departments d ON d.id = s.department_id`;

export async function findAll() {
  const [rows] = await pool.query(`${SELECT_STUDENT} ORDER BY u.surname, u.name`);
  return rows;
}

export async function findById(id) {
  const [rows] = await pool.execute(`${SELECT_STUDENT} WHERE u.id = ?`, [id]);
  return rows[0];
}

export async function setScore(id, score) {
  await pool.execute('UPDATE students SET evaluation_score = ? WHERE user_id = ?', [score, id]);
}
