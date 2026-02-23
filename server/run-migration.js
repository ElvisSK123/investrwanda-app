const { Pool } = require('pg');
const dotenv = require('dotenv');

dotenv.config();

const pool = new Pool({
    user: process.env.DB_USER,
    host: process.env.DB_HOST,
    database: process.env.DB_NAME,
    password: process.env.DB_PASSWORD,
    port: process.env.DB_PORT ? Number(process.env.DB_PORT) : 5432
});

const migrations = [
    // Add missing columns to users table
    `ALTER TABLE users ADD COLUMN IF NOT EXISTS email_verified BOOLEAN DEFAULT FALSE`,
    `ALTER TABLE users ADD COLUMN IF NOT EXISTS email_verified_at TIMESTAMP WITH TIME ZONE`,
    `ALTER TABLE users ADD COLUMN IF NOT EXISTS deleted_at TIMESTAMP WITH TIME ZONE`,
    `ALTER TABLE users ADD COLUMN IF NOT EXISTS last_login_at TIMESTAMP WITH TIME ZONE`,
    `ALTER TABLE users ADD COLUMN IF NOT EXISTS last_active_at TIMESTAMP WITH TIME ZONE`,
    `ALTER TABLE users ADD COLUMN IF NOT EXISTS avatar_url VARCHAR(500)`,
    `ALTER TABLE users ADD COLUMN IF NOT EXISTS status VARCHAR(20) DEFAULT 'active'`,
    
    // Create user_settings table
    `CREATE TABLE IF NOT EXISTS user_settings (
        id SERIAL PRIMARY KEY,
        user_id INTEGER REFERENCES users(id) ON DELETE CASCADE UNIQUE,
        email_notifications BOOLEAN DEFAULT TRUE,
        push_notifications BOOLEAN DEFAULT TRUE,
        marketing_emails BOOLEAN DEFAULT FALSE,
        meeting_reminders BOOLEAN DEFAULT TRUE,
        message_notifications BOOLEAN DEFAULT TRUE,
        listing_updates BOOLEAN DEFAULT TRUE,
        language VARCHAR(10) DEFAULT 'en',
        timezone VARCHAR(50) DEFAULT 'Africa/Kigali',
        currency VARCHAR(10) DEFAULT 'RWF',
        created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
    )`,
    
    // Create investor_profiles table
    `CREATE TABLE IF NOT EXISTS investor_profiles (
        id SERIAL PRIMARY KEY,
        user_id INTEGER REFERENCES users(id) ON DELETE CASCADE UNIQUE,
        investment_interests TEXT[],
        min_investment DECIMAL(15,2),
        max_investment DECIMAL(15,2),
        preferred_sectors TEXT[],
        accredited_investor BOOLEAN DEFAULT FALSE,
        created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
    )`,
    
    // Create founder_profiles table
    `CREATE TABLE IF NOT EXISTS founder_profiles (
        id SERIAL PRIMARY KEY,
        user_id INTEGER REFERENCES users(id) ON DELETE CASCADE UNIQUE,
        company_role VARCHAR(100),
        linkedin_url VARCHAR(500),
        years_experience INTEGER,
        previous_exits INTEGER DEFAULT 0,
        created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
    )`,
    
    // Create refresh_tokens table
    `CREATE TABLE IF NOT EXISTS refresh_tokens (
        id SERIAL PRIMARY KEY,
        user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
        token_hash VARCHAR(255) NOT NULL,
        expires_at TIMESTAMP WITH TIME ZONE NOT NULL,
        is_revoked BOOLEAN DEFAULT FALSE,
        ip_address VARCHAR(45),
        user_agent TEXT,
        created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
    )`,
    
    // Create email_verification_tokens table
    `CREATE TABLE IF NOT EXISTS email_verification_tokens (
        id SERIAL PRIMARY KEY,
        user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
        token VARCHAR(255) NOT NULL,
        expires_at TIMESTAMP WITH TIME ZONE NOT NULL,
        used_at TIMESTAMP WITH TIME ZONE,
        created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
    )`,
    
    // Create password_reset_tokens table
    `CREATE TABLE IF NOT EXISTS password_reset_tokens (
        id SERIAL PRIMARY KEY,
        user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
        token_hash VARCHAR(255) NOT NULL,
        expires_at TIMESTAMP WITH TIME ZONE NOT NULL,
        used_at TIMESTAMP WITH TIME ZONE,
        created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
    )`,
    
    // Create oauth_accounts table
    `CREATE TABLE IF NOT EXISTS oauth_accounts (
        id SERIAL PRIMARY KEY,
        user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
        provider VARCHAR(50) NOT NULL,
        provider_user_id VARCHAR(255) NOT NULL,
        provider_email VARCHAR(255),
        access_token TEXT,
        refresh_token TEXT,
        created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
        UNIQUE(provider, provider_user_id)
    )`,
    
    // Create conversations table
    `CREATE TABLE IF NOT EXISTS conversations (
        id SERIAL PRIMARY KEY,
        listing_id INTEGER REFERENCES listings(id) ON DELETE SET NULL,
        created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
    )`,
    
    // Create conversation_participants table
    `CREATE TABLE IF NOT EXISTS conversation_participants (
        id SERIAL PRIMARY KEY,
        conversation_id INTEGER REFERENCES conversations(id) ON DELETE CASCADE,
        user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
        joined_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
        left_at TIMESTAMP WITH TIME ZONE,
        UNIQUE(conversation_id, user_id)
    )`,
    
    // Add columns to meetings table
    `ALTER TABLE meetings ADD COLUMN IF NOT EXISTS host_id INTEGER REFERENCES users(id)`,
    `ALTER TABLE meetings ADD COLUMN IF NOT EXISTS guest_id INTEGER REFERENCES users(id)`,
    `ALTER TABLE meetings ADD COLUMN IF NOT EXISTS listing_id INTEGER REFERENCES listings(id)`,
    `ALTER TABLE meetings ADD COLUMN IF NOT EXISTS duration_minutes INTEGER DEFAULT 30`,
    `ALTER TABLE meetings ADD COLUMN IF NOT EXISTS meeting_type VARCHAR(20) DEFAULT 'video'`,
    `ALTER TABLE meetings ADD COLUMN IF NOT EXISTS meeting_link VARCHAR(500)`,
    `ALTER TABLE meetings ADD COLUMN IF NOT EXISTS location VARCHAR(255)`,
    `ALTER TABLE meetings ADD COLUMN IF NOT EXISTS cancellation_reason TEXT`,
    `ALTER TABLE meetings ADD COLUMN IF NOT EXISTS cancelled_by INTEGER REFERENCES users(id)`,
    
    // Create meeting_participants table
    `CREATE TABLE IF NOT EXISTS meeting_participants (
        id SERIAL PRIMARY KEY,
        meeting_id INTEGER REFERENCES meetings(id) ON DELETE CASCADE,
        user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
        response_status VARCHAR(20) DEFAULT 'pending',
        created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
        UNIQUE(meeting_id, user_id)
    )`,
    
    // Create saved_listings table
    `CREATE TABLE IF NOT EXISTS saved_listings (
        id SERIAL PRIMARY KEY,
        user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
        listing_id INTEGER REFERENCES listings(id) ON DELETE CASCADE,
        notes TEXT,
        created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
        UNIQUE(user_id, listing_id)
    )`,
    
    // Create listing_views table
    `CREATE TABLE IF NOT EXISTS listing_views (
        id SERIAL PRIMARY KEY,
        listing_id INTEGER REFERENCES listings(id) ON DELETE CASCADE,
        user_id INTEGER REFERENCES users(id) ON DELETE SET NULL,
        ip_address VARCHAR(45),
        source VARCHAR(50),
        viewed_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
    )`,
    
    // Create login_activity table
    `CREATE TABLE IF NOT EXISTS login_activity (
        id SERIAL PRIMARY KEY,
        user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
        ip_address VARCHAR(45),
        user_agent TEXT,
        status VARCHAR(20) NOT NULL,
        failure_reason VARCHAR(255),
        created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
    )`,
    
    // Add columns to listings table
    `ALTER TABLE listings ADD COLUMN IF NOT EXISTS saved_count INTEGER DEFAULT 0`,
    `ALTER TABLE listings ADD COLUMN IF NOT EXISTS view_count INTEGER DEFAULT 0`,
    
    // Add columns to notifications table
    `ALTER TABLE notifications ADD COLUMN IF NOT EXISTS related_id INTEGER`,
    `ALTER TABLE notifications ADD COLUMN IF NOT EXISTS related_type VARCHAR(50)`
];

async function runMigrations() {
    console.log('Starting database migrations...\n');
    
    for (let i = 0; i < migrations.length; i++) {
        const sql = migrations[i];
        const shortSql = sql.substring(0, 60).replace(/\s+/g, ' ') + '...';
        
        try {
            await pool.query(sql);
            console.log(`✓ [${i + 1}/${migrations.length}] ${shortSql}`);
        } catch (error) {
            if (error.code === '42701') { // Column already exists
                console.log(`○ [${i + 1}/${migrations.length}] Already exists: ${shortSql}`);
            } else if (error.code === '42P07') { // Table already exists
                console.log(`○ [${i + 1}/${migrations.length}] Table exists: ${shortSql}`);
            } else {
                console.error(`✗ [${i + 1}/${migrations.length}] Failed: ${shortSql}`);
                console.error(`  Error: ${error.message}`);
            }
        }
    }
    
    console.log('\nMigrations complete!');
    await pool.end();
}

runMigrations().catch(err => {
    console.error('Migration failed:', err);
    process.exit(1);
});
