import { writeFileSync } from 'node:fs';
import pool from './config/db.js';

const value = (v) =>
  v !== null && typeof v === 'object' && !(v instanceof Date) && !Buffer.isBuffer(v)
    ? pool.escape(JSON.stringify(v))
    : pool.escape(v);

try {
  const lines = ['SET NAMES utf8mb4;', 'SET FOREIGN_KEY_CHECKS = 0;'];
  const [tables] = await pool.query("SHOW FULL TABLES WHERE Table_type = 'BASE TABLE'");

  for (const row of tables) {
    const table = Object.values(row)[0];
    const [[info]] = await pool.query(`SHOW CREATE TABLE \`${table}\``);
    lines.push('', `DROP TABLE IF EXISTS \`${table}\`;`, `${info['Create Table']};`);

    if (table === 'sessions') continue;

    const [rows] = await pool.query(`SELECT * FROM \`${table}\``);
    for (const r of rows) {
      const columns = Object.keys(r).map((c) => `\`${c}\``).join(', ');
      const values = Object.values(r).map(value).join(', ');
      lines.push(`INSERT INTO \`${table}\` (${columns}) VALUES (${values});`);
    }
  }

  lines.push('', 'SET FOREIGN_KEY_CHECKS = 1;', '');
  writeFileSync('yams_export.sql', lines.join('\n'));
  console.log('yams_export.sql oluşturuldu.');
} finally {
  await pool.end();
}