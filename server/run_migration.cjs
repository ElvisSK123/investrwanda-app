const { Pool } = require('pg');
const fs = require('fs');
const path = require('path');

const pool = new Pool({ user: 'postgres', host: 'localhost', database: 'investrwandaapp', password: 'kagaba', port: 5174 });

async function main() {
  try {
    const sql = fs.readFileSync(path.join(__dirname, 'db', 'migration_fix.sql'), 'utf8');
    const result = await pool.query(sql);
    console.log('Migration executed successfully!');
    console.log('Result:', JSON.stringify(result));
  } catch (e) {
    console.error('Migration error:', e.message);
  } finally {
    await pool.end();
  }
}
main();
