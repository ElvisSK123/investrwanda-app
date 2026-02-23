const { Pool } = require('pg');
require('dotenv').config();

const pool = new Pool({
    user: process.env.DB_USER,
    host: process.env.DB_HOST,
    database: process.env.DB_NAME,
    password: process.env.DB_PASSWORD,
    port: process.env.DB_PORT ? Number(process.env.DB_PORT) : 5432
});

async function runMigration() {
    try {
        console.log('Adding coordinates to listings table...');

        await pool.query(`
            ALTER TABLE listings 
            ADD COLUMN IF NOT EXISTS latitude DOUBLE PRECISION,
            ADD COLUMN IF NOT EXISTS longitude DOUBLE PRECISION
        `);

        console.log('Added latitude and longitude columns');

        // Update sample data with Kigali coordinates as a fallback
        await pool.query(`
            UPDATE listings 
            SET latitude = -1.9441, longitude = 30.0619 
            WHERE latitude IS NULL
        `);

        console.log('Updated sample data with default coordinates');
        console.log('Migration completed successfully');
    } catch (error) {
        console.error('Migration failed:', error);
    } finally {
        await pool.end();
    }
}

runMigration();
