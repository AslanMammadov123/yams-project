import pool from '../config/db.js';

// All writes use the same connection until commit or rollback.
export async function transaction(work) {
  const db = await pool.getConnection();
  try {
    await db.beginTransaction();
    const result = await work(db);
    await db.commit();
    return result;
  } catch (error) {
    await db.rollback();
    throw error;
  } finally {
    db.release();
  }
}

export async function getData(db = pool) {

    const lock = db === pool ? '' : ' FOR UPDATE';

    const [companies] = await db.query(`
        SELECT c.id, c.name, c.quota, c.interview_language, c.min_cgpa,

            (SELECT GROUP_CONCAT(d.name ORDER BY d.name SEPARATOR ', ')
             FROM company_departments cd
             JOIN departments d ON d.id = cd.department_id
             WHERE cd.company_id = c.id) AS departments,

            (SELECT GROUP_CONCAT(sec.name ORDER BY sec.name SEPARATOR ', ')
             FROM company_sectors cs
             JOIN sectors sec ON sec.id = cs.sector_id
             WHERE cs.company_id = c.id) AS sectors

        FROM companies c
        ORDER BY c.id
    ` + lock);


    const [eligible] = await db.query(`
        SELECT c.id AS company_id, s.user_id AS student_id,
               s.student_no, u.name, u.surname,
               d.name AS department, s.evaluation_score,

            (SELECT GROUP_CONCAT(sec.name ORDER BY sec.name SEPARATOR ', ')
             FROM student_sectors ss
             JOIN sectors sec ON sec.id = ss.sector_id
             WHERE ss.student_id = s.user_id) AS sectors,

            (cd.department_id IS NOT NULL) AS preferred

        FROM companies c
        JOIN students s
            ON s.interview_language = c.interview_language
        JOIN users u
            ON u.id = s.user_id
        JOIN departments d
            ON d.id = s.department_id
        LEFT JOIN company_departments cd
            ON cd.company_id = c.id
            AND cd.department_id = s.department_id

        WHERE s.evaluation_score IS NOT NULL
        AND (c.min_cgpa IS NULL OR s.cgpa >= c.min_cgpa)
        AND EXISTS (
            SELECT 1
            FROM student_sectors ss
            JOIN company_sectors cs
                ON cs.sector_id = ss.sector_id
            WHERE ss.student_id = s.user_id
            AND cs.company_id = c.id
        )

        ORDER BY c.id, preferred DESC, s.evaluation_score DESC, s.user_id
    `);


    const [matches] = await db.query(`
        SELECT m.id, m.company_id, m.student_id, m.status,
               s.student_no, u.name, u.surname,
               d.name AS department, s.evaluation_score,

            (SELECT GROUP_CONCAT(sec.name ORDER BY sec.name SEPARATOR ', ')
             FROM student_sectors ss
             JOIN sectors sec ON sec.id = ss.sector_id
             WHERE ss.student_id = s.user_id) AS sectors

        FROM matches m
        JOIN students s ON s.user_id = m.student_id
        JOIN users u ON u.id = s.user_id
        JOIN departments d ON d.id = s.department_id

        ORDER BY m.company_id, m.id
    `);


    const byId = new Map();

    for (const company of companies) {
        company.candidates = [];
        company.matches = [];
        byId.set(company.id, company);
    }

    for (const student of eligible) {
        byId.get(student.company_id)?.candidates.push(student);
    }

    for (const match of matches) {
        byId.get(match.company_id)?.matches.push(match);
    }

    return {
        companies,
        total: matches.length,
        approved: matches.some(m => m.status === 'approved')
    };
}

export function add(db, studentId, companyId) {
  return db.query(
    "INSERT INTO matches (student_id, company_id, status) VALUES (?, ?, 'suggested')",
    [studentId, companyId]
  );
}

export function remove(db, matchId) {
  return db.query("DELETE FROM matches WHERE id = ? AND status = 'suggested'", [matchId]);
}

export function approve(db) {
  return db.query("UPDATE matches SET status = 'approved' WHERE status = 'suggested'");
}
