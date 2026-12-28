import bcrypt from 'bcrypt';
import pool from './config/db.js';
import { SALT_ROUNDS } from './config/constants.js';

const departments = ['CTIS', 'Computer Engineering', 'Industrial Engineering', 'Management'];
const sectors = ['Banking', 'Software', 'Defense', 'Retail', 'Consulting', 'Telecom'];

const students = [
  ['22000001', 'Ayşe', 'Yılmaz', 'CTIS', 3.45, 'English', ['Software', 'Banking']],
  ['22000002', 'Mehmet', 'Demir', 'Computer Engineering', 3.10, 'English', ['Defense', 'Software']],
  ['22000003', 'Elif', 'Kaya', 'Industrial Engineering', 2.80, 'Turkish', ['Retail', 'Consulting']],
  ['22000004', 'Can', 'Şahin', 'Management', 3.70, 'English', ['Banking', 'Consulting']]
];

const companies = [
  ['Anka Yazılım', 'hr@anka.example', 'Selin', 'English', 2, ['CTIS', 'Computer Engineering'], ['Software']],
  ['Marmara Bank', 'hr@marmara.example', 'Burak', 'English', 1, ['Management', 'CTIS'], ['Banking']],
  ['Toros Retail', 'hr@toros.example', 'Deniz', 'Turkish', 2, ['Industrial Engineering'], ['Retail']]
];

async function idByName(table, name) {
  const [rows] = await pool.execute(`SELECT id FROM ${table} WHERE name = ?`, [name]);
  return rows[0].id;
}

async function addUser(role, name, surname, email, hash) {
  await pool.execute(
    'INSERT IGNORE INTO users (role, name, surname, email, password_hash) VALUES (?,?,?,?,?)',
    [role, name, surname, email, hash]
  );
  const [rows] = await pool.execute('SELECT id FROM users WHERE email = ?', [email]);
  return rows[0].id;
}

async function seed() {
  for (const name of departments) {
    await pool.execute('INSERT IGNORE INTO departments (name) VALUES (?)', [name]);
  }
  for (const name of sectors) {
    await pool.execute('INSERT IGNORE INTO sectors (name) VALUES (?)', [name]);
  }

  
  const adminHash = await bcrypt.hash('Admin123!', SALT_ROUNDS);
  const demoHash = await bcrypt.hash('Demo123!', SALT_ROUNDS);

  await addUser('admin', 'Career', 'Administration', 'admin@yams.example', adminHash);

  for (const [no, name, surname, dept, cgpa, lang, prefs] of students) {
    const email = `student${no.slice(-1)}@ug.bilkent.edu.tr`;
    const id = await addUser('student', name, surname, email, demoHash);
    await pool.execute(
      `INSERT IGNORE INTO students (user_id, student_no, department_id, cgpa, interview_language)
       VALUES (?,?,?,?,?)`,
      [id, no, await idByName('departments', dept), cgpa, lang]
    );
    for (const sector of prefs) {
      await pool.execute('INSERT IGNORE INTO student_sectors VALUES (?,?)',
        [id, await idByName('sectors', sector)]);
    }
  }

  for (const [company, email, rep, lang, quota, depts, secs] of companies) {
    const userId = await addUser('company', rep, '', email, demoHash);
    await pool.execute(
      'INSERT IGNORE INTO companies (user_id, name, interview_language, quota) VALUES (?,?,?,?)',
      [userId, company, lang, quota]
    );
    const companyId = await idByName('companies', company);
    for (const d of depts) {
      await pool.execute('INSERT IGNORE INTO company_departments VALUES (?,?)',
        [companyId, await idByName('departments', d)]);
    }
    for (const s of secs) {
      await pool.execute('INSERT IGNORE INTO company_sectors VALUES (?,?)',
        [companyId, await idByName('sectors', s)]);
    }
  }
}

seed()
  .then(() => console.log('Seed ok'))
  .catch((err) => { console.error(err); process.exitCode = 1; })
  .finally(() => pool.end());
