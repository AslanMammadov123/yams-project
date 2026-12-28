import pool from '../config/db.js';
import { transaction } from './matchingModel.js';

const SELECT_COMPANY = `
  SELECT c.*, u.name AS representative, u.email
  FROM companies c
  LEFT JOIN users u ON u.id = c.user_id`;

async function withChoices(company) {
  if (!company) return null;
  const [departments] = await pool.execute(
    'SELECT department_id FROM company_departments WHERE company_id = ?', [company.id]
  );
  const [sectors] = await pool.execute(
    'SELECT sector_id FROM company_sectors WHERE company_id = ?', [company.id]
  );
  company.departmentIds = departments.map(row => String(row.department_id));
  company.sectorIds = sectors.map(row => String(row.sector_id));
  return company;
}

export async function findAll() {
  const [rows] = await pool.query(`${SELECT_COMPANY} ORDER BY c.name`);
  return rows;
}

export async function findById(id) {
  const [rows] = await pool.execute(`${SELECT_COMPANY} WHERE c.id = ?`, [id]);
  return withChoices(rows[0]);
}

export async function findByUserId(userId) {
  const [rows] = await pool.execute(`${SELECT_COMPANY} WHERE c.user_id = ?`, [userId]);
  return withChoices(rows[0]);
}

export async function countApproved(companyId) {
  const [rows] = await pool.execute(
    "SELECT COUNT(*) AS total FROM matches WHERE company_id = ? AND status = 'approved'", [companyId]
  );
  return rows[0].total;
}

async function addAccount(db, account, passwordHash) {
  const [result] = await db.execute(
    "INSERT INTO users (role, name, email, password_hash) VALUES ('company', ?, ?, ?)",
    [account.representative, account.email, passwordHash]
  );
  return result.insertId;
}

async function writeInfo(db, companyId, data) {
  await db.execute(
    'UPDATE companies SET name = ?, interview_language = ?, description = ? WHERE id = ?',
    [data.name, data.language, data.description || null, companyId]
  );
}

async function writePreferences(db, companyId, data) {
  await db.execute(
    'UPDATE companies SET quota = ?, min_cgpa = ? WHERE id = ?',
    [Number(data.quota), data.minCgpa === '' ? null : data.minCgpa, companyId]
  );
  await db.execute('DELETE FROM company_departments WHERE company_id = ?', [companyId]);
  await db.execute('DELETE FROM company_sectors WHERE company_id = ?', [companyId]);

  for (const departmentId of data.departmentIds) {
    await db.execute(
      'INSERT INTO company_departments (company_id, department_id) VALUES (?, ?)',
      [companyId, departmentId]
    );
  }
  for (const sectorId of data.sectorIds) {
    await db.execute(
      'INSERT INTO company_sectors (company_id, sector_id) VALUES (?, ?)',
      [companyId, sectorId]
    );
  }
}

export function register(data, passwordHash) {
  return transaction(async db => {
    const userId = await addAccount(db, data, passwordHash);
    await db.execute('INSERT INTO companies (user_id, name) VALUES (?, ?)', [userId, data.name]);
  });
}

export function updateProfile(company, data) {
  return transaction(async db => {
    await writeInfo(db, company.id, data);
    await db.execute('UPDATE users SET name = ? WHERE id = ?', [data.representative, company.user_id]);
  });
}

export function updatePreferences(companyId, data) {
  return transaction(db => writePreferences(db, companyId, data));
}

export function create(data, passwordHash) {
  return transaction(async db => {
    const userId = data.email ? await addAccount(db, data, passwordHash) : null;
    const [result] = await db.execute(
      'INSERT INTO companies (user_id, name) VALUES (?, ?)', [userId, data.name]
    );
    await writeInfo(db, result.insertId, data);
    await writePreferences(db, result.insertId, data);
  });
}

export function update(company, data, passwordHash) {
  return transaction(async db => {
    await writeInfo(db, company.id, data);
    await writePreferences(db, company.id, data);

    if (company.user_id) {
      await db.execute(
        'UPDATE users SET name = ?, email = ? WHERE id = ?',
        [data.representative, data.email, company.user_id]
      );
      if (passwordHash) {
        await db.execute('UPDATE users SET password_hash = ? WHERE id = ?', [passwordHash, company.user_id]);
      }
    } else if (data.email) {
      const userId = await addAccount(db, data, passwordHash);
      await db.execute('UPDATE companies SET user_id = ? WHERE id = ?', [userId, company.id]);
    }
  });
}

export function remove(company) {
  return transaction(async db => {
    await db.execute('DELETE FROM companies WHERE id = ?', [company.id]);
    if (company.user_id) {
      await db.execute("DELETE FROM users WHERE id = ? AND role = 'company'", [company.user_id]);
    }
  });
}

export async function findMatchedStudents(companyId) {
  const [rows] = await pool.execute(
    `SELECT s.user_id AS id, s.student_no, s.cgpa, s.interview_language, s.cv_path,
            u.name, u.surname, u.email, d.name AS department,
            (SELECT GROUP_CONCAT(sec.name ORDER BY sec.name SEPARATOR ', ')
             FROM student_sectors ss
             JOIN sectors sec ON sec.id = ss.sector_id
             WHERE ss.student_id = s.user_id) AS sectors
     FROM matches m
     JOIN students s ON s.user_id = m.student_id
     JOIN users u ON u.id = s.user_id
     JOIN departments d ON d.id = s.department_id
     WHERE m.company_id = ? AND m.status = 'approved'
     ORDER BY u.surname, u.name`,
    [companyId]
  );
  return rows;
}

export async function findMatchedCv(companyId, studentId) {
  const [rows] = await pool.execute(
    `SELECT s.student_no, s.cv_path
     FROM matches m
     JOIN students s ON s.user_id = m.student_id
     WHERE m.company_id = ? AND m.student_id = ? AND m.status = 'approved'`,
    [companyId, studentId]
  );
  return rows[0];
}
