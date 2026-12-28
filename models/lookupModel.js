import pool from '../config/db.js';

function lookupModel(table) {
  if (!['departments', 'sectors'].includes(table)) throw new Error('Invalid table');

  return {
    async findAll() {
      const [rows] = await pool.query(`SELECT * FROM ${table} ORDER BY name`);
      return rows;
    },
    async findById(id) {
      const [rows] = await pool.execute(`SELECT * FROM ${table} WHERE id = ?`, [id]);
      return rows[0];
    },
    async create(name) {
      await pool.execute(`INSERT INTO ${table} (name) VALUES (?)`, [name]);
    },
    async update(id, name) {
      await pool.execute(`UPDATE ${table} SET name = ? WHERE id = ?`, [name, id]);
    },
    async remove(id) {
      await pool.execute(`DELETE FROM ${table} WHERE id = ?`, [id]);
    }
  };
}

export const Department = lookupModel('departments');
export const Sector = lookupModel('sectors');
