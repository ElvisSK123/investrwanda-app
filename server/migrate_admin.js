const { Pool } = require('pg');
require('dotenv').config({ path: './server/.env' });

const pool = new Pool({
    user: process.env.DB_USER,
    host: process.env.DB_HOST,
    database: process.env.DB_NAME,
    password: process.env.DB_PASSWORD,
    port: process.env.DB_PORT,
});

async function migrate() {
    try {
        console.log('Starting Admin Dashboard Migration...');

        // 1. Update Users Table
        console.log('Updating users table...');
        await pool.query(`
            ALTER TABLE users 
            ADD COLUMN IF NOT EXISTS status VARCHAR(50) DEFAULT 'Active',
            ADD COLUMN IF NOT EXISTS last_active_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP;
        `);

        // 2. Create Meetings Table
        console.log('Creating meetings table...');
        await pool.query(`
            CREATE TABLE IF NOT EXISTS meetings (
                id SERIAL PRIMARY KEY,
                title VARCHAR(255) NOT NULL,
                organizer_id INTEGER REFERENCES users(id),
                participant_id INTEGER REFERENCES users(id),
                listing_id INTEGER REFERENCES listings(id),
                date TIMESTAMP NOT NULL,
                status VARCHAR(50) DEFAULT 'Pending', -- Pending, Confirmed, Completed, Cancelled
                type VARCHAR(50) DEFAULT 'Virtual',
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            );
        `);

        // 3. Create Audit Logs Table
        console.log('Creating audit_logs table...');
        await pool.query(`
            CREATE TABLE IF NOT EXISTS audit_logs (
                id SERIAL PRIMARY KEY,
                user_id INTEGER REFERENCES users(id),
                action VARCHAR(100) NOT NULL,
                target VARCHAR(100),
                ip VARCHAR(50),
                details TEXT,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            );
        `);

        // 4. Create KYC Verifications Table
        console.log('Creating kyc_verifications table...');
        await pool.query(`
            CREATE TABLE IF NOT EXISTS kyc_verifications (
                id SERIAL PRIMARY KEY,
                user_id INTEGER REFERENCES users(id),
                document_type VARCHAR(50),
                document_url VARCHAR(500),
                status VARCHAR(50) DEFAULT 'Pending', -- Pending, Verified, Rejected
                submitted_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                reviewed_at TIMESTAMP,
                reviewed_by INTEGER REFERENCES users(id)
            );
        `);

        // 5. Create Platform Settings Table (Used in SettingsView)
        console.log('Creating platform_settings table...');
        await pool.query(`
            CREATE TABLE IF NOT EXISTS platform_settings (
                key VARCHAR(100) PRIMARY KEY,
                value TEXT,
                description TEXT,
                updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            );
        `);

        // 6. Seed Data
        console.log('Seeding initial data...');

        // Seed Platform Settings
        await pool.query(`
            INSERT INTO platform_settings (key, value, description) VALUES
            ('site_name', 'InvestRwanda', 'Platform Name'),
            ('maintenance_mode', 'false', 'Enable/Disable Maintenance Mode'),
            ('min_investment', '1000', 'Minimum Investment Amount')
            ON CONFLICT (key) DO NOTHING;
        `);

        // Seed Meetings (Need valid user IDs - fetching first available)
        const userRes = await pool.query('SELECT id FROM users LIMIT 2');
        if (userRes.rows.length >= 2) {
            const u1 = userRes.rows[0].id;
            const u2 = userRes.rows[1].id;
            await pool.query(`
                INSERT INTO meetings (title, organizer_id, participant_id, date, status, type) VALUES
                ('Investment Strategy Review', $1, $2, NOW() + INTERVAL '2 days', 'Pending', 'Virtual'),
                ('Quarterly Compliance Audit', $2, $1, NOW() + INTERVAL '5 days', 'Confirmed', 'Physical')
            `, [u1, u2]);
        }

        // Seed Audit Logs
        if (userRes.rows.length > 0) {
            const u1 = userRes.rows[0].id;
            await pool.query(`
                INSERT INTO audit_logs (user_id, action, target, ip, details) VALUES
                ($1, 'LOGIN', 'System', '192.168.1.1', 'User logged in successfully'),
                ($1, 'UPDATE_PROFILE', 'User Profile', '192.168.1.1', 'Updated contact information'),
                ($1, 'VIEW_LISTINGS', 'Listings', '192.168.1.1', 'Viewed listing #101')
            `, [u1]);
        }

        console.log('Migration completed successfully.');
    } catch (error) {
        console.error('Migration failed:', error);
    } finally {
        await pool.end();
    }
}

migrate();
