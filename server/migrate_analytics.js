const { Pool } = require('pg');
require('dotenv').config();

const pool = new Pool({
    user: process.env.DB_USER,
    host: process.env.DB_HOST,
    database: process.env.DB_NAME,
    password: process.env.DB_PASSWORD,
    port: 5174 // forcing port as dotenv might be failing to pick up the number correctly in this context
});

async function runMigration() {
    try {
        console.log('Running migration...');

        // 1. Add views to listings
        await pool.query('ALTER TABLE listings ADD COLUMN IF NOT EXISTS views INTEGER DEFAULT 0');
        console.log('Added views column to listings');

        // 2. Add profile fields to users
        await pool.query('ALTER TABLE users ADD COLUMN IF NOT EXISTS phone VARCHAR(50)');
        await pool.query('ALTER TABLE users ADD COLUMN IF NOT EXISTS location VARCHAR(255)');
        await pool.query('ALTER TABLE users ADD COLUMN IF NOT EXISTS bio TEXT');
        console.log('Added phone, location, bio columns to users');

        console.log('Migration completed successfully');
    } catch (error) {
        console.error('Migration failed:', error);
    } finally {
        await pool.end();
    }
}

runMigration();
