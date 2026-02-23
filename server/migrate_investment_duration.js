const { Pool } = require('pg');

const pool = new Pool({
    user: 'postgres',
    host: 'localhost',
    database: 'investrwandaapp',
    password: 'kagaba',
    port: 5174
});

async function migrate() {
    try {
        console.log('Starting migration to add investment_duration...');

        const query = 'ALTER TABLE listings ADD COLUMN IF NOT EXISTS investment_duration VARCHAR(100)';

        console.log(`Executing: ${query}`);
        await pool.query(query);

        console.log('Migration completed successfully.');
    } catch (err) {
        console.error('Migration failed:', err);
    } finally {
        await pool.end();
    }
}

migrate();
