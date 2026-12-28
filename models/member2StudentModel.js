import pool from "../config/db.js";

export async function getDepartments() {
    const [rows] = await pool.query("SELECT id, name FROM departments ORDER BY name");
    return rows;
}

export async function getSectors() {
    const [rows] = await pool.query("SELECT id, name FROM sectors ORDER BY name");
    return rows;
}

export async function registerStudent(data, passwordHash) {
    const conn = await pool.getConnection();
    try {
        await conn.beginTransaction();

        const [result] = await conn.query(
            "INSERT INTO users (name, surname, email, password_hash, role) VALUES (?, ?, ?, ?, 'student')",
            [data.firstName, data.lastName, data.email, passwordHash]
        );

        await conn.query(
            "INSERT INTO students (user_id, student_no, department_id) VALUES (?, ?, ?)",
            [result.insertId, data.studentNo, data.departmentId]
        );

        await conn.commit();
    } catch (err) {
        await conn.rollback();
        throw err;
    } finally {
        conn.release();
    }
}

export async function getStudent(userId) {
    const [rows] = await pool.query(
        `SELECT s.*, u.name, u.surname, u.email, d.name AS department_name
         FROM students s
         JOIN users u ON s.user_id = u.id
         JOIN departments d ON s.department_id = d.id
         WHERE s.user_id = ?`,
        [userId]
    );
    if (rows.length === 0) return null;

    const student = rows[0];
    const [sectors] = await pool.query(
        "SELECT sector_id FROM student_sectors WHERE student_id = ?",
        [student.user_id]
    );
    student.sectorIds = sectors.map(row => String(row.sector_id));
    return student;
}

export async function updateProfile(userId, cgpa, language, sectorIds) {
    const conn = await pool.getConnection();
    try {
        await conn.beginTransaction();

        const [rows] = await conn.query(
            "SELECT user_id FROM students WHERE user_id = ? FOR UPDATE", [userId]
        );

        if (rows.length === 0) {
            await conn.rollback();
            return false;
        }

        const studentId = rows[0].user_id;

        await conn.query(
            "UPDATE students SET cgpa = ?, interview_language = ? WHERE user_id = ?",
            [cgpa, language, studentId]
        );
        await conn.query("DELETE FROM student_sectors WHERE student_id = ?", [studentId]);

        for (const sector of sectorIds) {
            await conn.query(
                "INSERT INTO student_sectors (student_id, sector_id) VALUES (?, ?)",
                [studentId, sector]
            );
        }

        await conn.commit();
        return true;
    } catch (err) {
        await conn.rollback();
        throw err;
    } finally {
        conn.release();
    }
}

export async function replaceCV(userId, filename, deadline) {
    const conn = await pool.getConnection();
    try {
        await conn.beginTransaction();

        const [rows] = await conn.query(
            "SELECT user_id, cv_path FROM students WHERE user_id = ? FOR UPDATE",
            [userId]
        );
        if (rows.length === 0) throw Object.assign(new Error("Student not found."), { status: 404 });
        if (!Number.isFinite(deadline) || Date.now() >= deadline) throw Object.assign(new Error("CV deadline has passed."), { status: 400 });

        await conn.query(
            "UPDATE students SET cv_path = ? WHERE user_id = ?",
            [filename, rows[0].user_id]
        );

        await conn.commit();
        return rows[0].cv_path;
    } catch (err) {
        await conn.rollback();
        throw err;
    } finally {
        conn.release();
    }
}

export async function getMatches(userId) {
    const [rows] = await pool.query(
        `SELECT c.name, c.description, c.interview_language
         FROM matches m
         JOIN students s ON s.user_id = m.student_id
         JOIN companies c ON c.id = m.company_id
         WHERE s.user_id = ? AND m.status = 'approved'
         ORDER BY c.name`,
        [userId]
    );
    return rows;
}
