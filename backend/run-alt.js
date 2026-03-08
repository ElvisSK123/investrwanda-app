require('dotenv').config();
const pool = require('./database');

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
