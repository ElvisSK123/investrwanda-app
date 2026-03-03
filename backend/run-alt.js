require('dotenv').config();
const { Pool } = require('pg');

const pool = new Pool({
    user: process.env.DB_USER || 'postgres',
    host: process.env.DB_HOST || 'localhost',
    database: process.env.DB_NAME || 'investrwandaapp',
    password: process.env.DB_PASSWORD || 'kagaba',
    port: process.env.DB_PORT ? Number(process.env.DB_PORT) : 5174
});

async function runAlt() {
    try {
        await pool.query(`
      ALTER TABLE listings ADD COLUMN IF NOT EXISTS latitude DECIMAL(10, 8);
      ALTER TABLE listings ADD COLUMN IF NOT EXISTS longitude DECIMAL(11, 8);
      ALTER TABLE listings ADD COLUMN IF NOT EXISTS solution TEXT;
      ALTER TABLE listings ADD COLUMN IF NOT EXISTS revenue_year1 VARCHAR(100);
      ALTER TABLE listings ADD COLUMN IF NOT EXISTS revenue_year2 VARCHAR(100);
      ALTER TABLE listings ADD COLUMN IF NOT EXISTS revenue_year3 VARCHAR(100);
      ALTER TABLE listings ADD COLUMN IF NOT EXISTS break_even_timeline VARCHAR(255);
      ALTER TABLE listings ADD COLUMN IF NOT EXISTS use_of_funds TEXT;
      ALTER TABLE listings ADD COLUMN IF NOT EXISTS reporting_frequency VARCHAR(100);
      ALTER TABLE listings ADD COLUMN IF NOT EXISTS structure_type VARCHAR(100);
    `);
        console.log('Altered listings table successfully.');
    } catch (err) {
        console.error(err);
    } finally {
        await pool.end();
    }
}
runAlt();
