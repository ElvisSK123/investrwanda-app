const { Pool } = require('pg');
require('dotenv').config();

const pool = new Pool({
    user: 'postgres',
    host: 'localhost',
    database: 'investrwandaapp',
    password: 'kagaba',
    port: 5174,
});

async function runSchema() {
    try {
        console.log('Creating saved_listings table...');
        await pool.query(`
      CREATE TABLE IF NOT EXISTS saved_listings (
        id SERIAL PRIMARY KEY,
        user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
        listing_id INTEGER REFERENCES listings(id) ON DELETE CASCADE,
        notes TEXT,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        UNIQUE(user_id, listing_id)
      );
      CREATE INDEX IF NOT EXISTS idx_saved_listings_user ON saved_listings(user_id);
      
      ALTER TABLE listings ADD COLUMN IF NOT EXISTS saves_count INTEGER DEFAULT 0;
    `);

        console.log('Saved listings table created successfully!');
    } catch (error) {
        console.error('Error executing schema:', error);
    } finally {
        await pool.end();
    }
}

runSchema();
