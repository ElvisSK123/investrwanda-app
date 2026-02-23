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
        console.log('Running migration for analytics tables...');

        // Favorites
        await pool.query(`
            CREATE TABLE IF NOT EXISTS favorites (
                id SERIAL PRIMARY KEY,
                user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
                listing_id INTEGER REFERENCES listings(id) ON DELETE CASCADE,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                UNIQUE(user_id, listing_id)
            );
        `);
        console.log('Created favorites table');

        // Inquiries
        await pool.query(`
            CREATE TABLE IF NOT EXISTS inquiries (
                id SERIAL PRIMARY KEY,
                listing_id INTEGER REFERENCES listings(id) ON DELETE CASCADE,
                investor_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
                seller_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
                subject VARCHAR(255),
                message TEXT,
                status VARCHAR(50) DEFAULT 'new',
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            );
        `);
        console.log('Created inquiries table');

        // Investments
        await pool.query(`
            CREATE TABLE IF NOT EXISTS investments (
                id SERIAL PRIMARY KEY,
                listing_id INTEGER REFERENCES listings(id) ON DELETE CASCADE,
                investor_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
                seller_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
                amount NUMERIC(15, 2) NOT NULL,
                payment_method VARCHAR(50),
                status VARCHAR(50) DEFAULT 'initiated',
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            );
        `);
        console.log('Created investments table');

        // Add inquiries_count to listings just in case (used in analytics.js update query in index.js?)
        // Wait, index.js has: await pool.query('UPDATE listings SET inquiries_count = inquiries_count + 1 WHERE id = $1', [listing_id]);
        await pool.query('ALTER TABLE listings ADD COLUMN IF NOT EXISTS inquiries_count INTEGER DEFAULT 0');
        console.log('Added inquiries_count to listings');

        console.log('Migration completed successfully');
    } catch (error) {
        console.error('Migration failed:', error);
    } finally {
        await pool.end();
    }
}

runMigration();
