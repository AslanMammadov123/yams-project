import pool from "../config/db.js";
export async function getReport() {
    const [totals] = await pool.query(`
      SELECT (SELECT COUNT(*) FROM students) AS total_students,
             (SELECT COUNT(*) FROM companies) AS total_companies,
             (SELECT COUNT(DISTINCT student_id) FROM matches WHERE status='approved') AS matched_students,
             (SELECT COUNT(*) FROM matches WHERE status='approved') AS confirmed_interviews
    `);
    const [quotas] = await pool.query(`
      SELECT c.id, c.name, c.quota,
             COUNT(m.student_id) AS used_quota,
             GREATEST(0, CAST(c.quota AS SIGNED) - COUNT(m.student_id)) AS remaining_quota
      FROM companies c
      LEFT JOIN matches m ON m.company_id=c.id AND m.status='approved'
      GROUP BY c.id,c.name,c.quota
      ORDER BY c.name
    `);
    const [departments] = await pool.query(`
      SELECT d.name, COUNT(DISTINCT s.user_id) AS students,
             COUNT(DISTINCT m.student_id) AS matched_students
      FROM departments d
      LEFT JOIN students s ON s.department_id=d.id
      LEFT JOIN matches m ON m.student_id=s.user_id AND m.status='approved'
      GROUP BY d.id,d.name
      ORDER BY d.name
    `);
    const [sectors] = await pool.query(`
      SELECT sec.name, COALESCE(sp.student_count,0) AS students,
             COALESCE(cp.company_count,0) AS companies
      FROM sectors sec
      LEFT JOIN (
        SELECT sector_id, COUNT(DISTINCT student_id) AS student_count
        FROM student_sectors GROUP BY sector_id
      ) sp ON sp.sector_id=sec.id
      LEFT JOIN (
        SELECT sector_id, COUNT(DISTINCT company_id) AS company_count
        FROM company_sectors GROUP BY sector_id
      ) cp ON cp.sector_id=sec.id
      ORDER BY sec.name
    `);
    const info = totals[0];
    info.remaining_quota = quotas.reduce((sum, c) => sum + Number(c.remaining_quota), 0);
    return { totals: info, quotas, departments, sectors };
}
