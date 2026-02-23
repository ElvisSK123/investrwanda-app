/**
 * Migration: Fix Investor-Founder Interaction Column Mismatches
 * 
 * This migration:
 * 1. Renames meetings.organizer_id → host_id, participant_id → guest_id
 * 2. Adds missing columns to meetings (guest_id, duration_minutes, meeting_type, etc.)
 * 3. Adds left_at to conversation_participants
 * 4. Adds source column to listing_views
 * 5. Ensures saves_count exists on listings
 * 
 * Run with: node server/migrate_interactions.js
 */

const { Pool } = require('pg');
require('dotenv').config();

const pool = new Pool({
    user: process.env.DB_USER,
    host: process.env.DB_HOST,
    database: process.env.DB_NAME,
    password: process.env.DB_PASSWORD,
    port: parseInt(process.env.DB_PORT) || 5432
});

async function runMigration() {
    const client = await pool.connect();
    try {
        console.log('Starting interactions migration...\n');

        await client.query('BEGIN');

        // ============================================================
        // 1. Fix meetings table: rename organizer_id → host_id, participant_id → guest_id
        // ============================================================
        console.log('[1/5] Fixing meetings table columns...');

        // Check if old columns exist and new ones don't
        const meetingsCols = await client.query(`
            SELECT column_name FROM information_schema.columns 
            WHERE table_name = 'meetings'
        `);
        const colNames = meetingsCols.rows.map(r => r.column_name);

        if (colNames.includes('organizer_id') && !colNames.includes('host_id')) {
            await client.query('ALTER TABLE meetings RENAME COLUMN organizer_id TO host_id');
            console.log('  Renamed organizer_id → host_id');
        } else if (!colNames.includes('host_id')) {
            await client.query('ALTER TABLE meetings ADD COLUMN host_id INTEGER REFERENCES users(id)');
            console.log('  Added host_id column');
        } else {
            console.log('  host_id already exists');
        }

        if (colNames.includes('participant_id') && !colNames.includes('guest_id')) {
            await client.query('ALTER TABLE meetings RENAME COLUMN participant_id TO guest_id');
            console.log('  Renamed participant_id → guest_id');
        } else if (!colNames.includes('guest_id')) {
            await client.query('ALTER TABLE meetings ADD COLUMN guest_id INTEGER REFERENCES users(id)');
            console.log('  Added guest_id column');
        } else {
            console.log('  guest_id already exists');
        }

        // Add missing meetings columns
        if (!colNames.includes('duration_minutes')) {
            await client.query('ALTER TABLE meetings ADD COLUMN duration_minutes INTEGER DEFAULT 30');
            console.log('  Added duration_minutes');
        }
        if (!colNames.includes('meeting_type')) {
            // Rename 'type' to 'meeting_type' if 'type' exists
            if (colNames.includes('type') && !colNames.includes('meeting_type')) {
                await client.query('ALTER TABLE meetings RENAME COLUMN type TO meeting_type');
                console.log('  Renamed type → meeting_type');
            } else {
                await client.query("ALTER TABLE meetings ADD COLUMN meeting_type VARCHAR(50) DEFAULT 'video'");
                console.log('  Added meeting_type');
            }
        }
        if (!colNames.includes('location')) {
            await client.query('ALTER TABLE meetings ADD COLUMN location VARCHAR(500)');
            console.log('  Added location');
        }

        // ============================================================
        // 2. Fix conversation_participants: add left_at
        // ============================================================
        console.log('\n[2/5] Fixing conversation_participants...');

        const cpCols = await client.query(`
            SELECT column_name FROM information_schema.columns 
            WHERE table_name = 'conversation_participants'
        `);
        const cpColNames = cpCols.rows.map(r => r.column_name);

        if (cpColNames.length === 0) {
            console.log('  Table does not exist yet — will be created by complete_schema.sql');
        } else {
            if (!cpColNames.includes('left_at')) {
                await client.query('ALTER TABLE conversation_participants ADD COLUMN left_at TIMESTAMP');
                console.log('  Added left_at column');
            } else {
                console.log('  left_at already exists');
            }
        }

        // ============================================================
        // 3. Fix listing_views: ensure referrer column exists
        // ============================================================
        console.log('\n[3/5] Fixing listing_views...');

        const lvCols = await client.query(`
            SELECT column_name FROM information_schema.columns 
            WHERE table_name = 'listing_views'
        `);
        const lvColNames = lvCols.rows.map(r => r.column_name);

        if (lvColNames.length === 0) {
            console.log('  Table does not exist yet — will be created by complete_schema.sql');
        } else {
            if (!lvColNames.includes('referrer')) {
                await client.query('ALTER TABLE listing_views ADD COLUMN referrer VARCHAR(500)');
                console.log('  Added referrer column');
            } else {
                console.log('  referrer already exists');
            }
        }

        // ============================================================
        // 4. Fix listings: ensure saves_count exists
        // ============================================================
        console.log('\n[4/5] Fixing listings table...');

        const listingsCols = await client.query(`
            SELECT column_name FROM information_schema.columns 
            WHERE table_name = 'listings'
        `);
        const listingsColNames = listingsCols.rows.map(r => r.column_name);

        if (!listingsColNames.includes('saves_count')) {
            await client.query('ALTER TABLE listings ADD COLUMN saves_count INTEGER DEFAULT 0');
            console.log('  Added saves_count');
        } else {
            console.log('  saves_count already exists');
        }

        // ============================================================
        // 5. Fix messages: ensure conversation_id and read_at exist
        // ============================================================
        console.log('\n[5/5] Fixing messages table...');

        const msgCols = await client.query(`
            SELECT column_name FROM information_schema.columns 
            WHERE table_name = 'messages'
        `);
        const msgColNames = msgCols.rows.map(r => r.column_name);

        if (msgColNames.length > 0) {
            if (!msgColNames.includes('conversation_id')) {
                await client.query('ALTER TABLE messages ADD COLUMN conversation_id INTEGER');
                console.log('  Added conversation_id');
            }
            if (!msgColNames.includes('read_at')) {
                await client.query('ALTER TABLE messages ADD COLUMN read_at TIMESTAMP');
                console.log('  Added read_at');
            }
            if (!msgColNames.includes('attachment_url')) {
                await client.query('ALTER TABLE messages ADD COLUMN attachment_url VARCHAR(500)');
                console.log('  Added attachment_url');
            }
            if (!msgColNames.includes('attachment_type')) {
                await client.query('ALTER TABLE messages ADD COLUMN attachment_type VARCHAR(50)');
                console.log('  Added attachment_type');
            }
        }

        await client.query('COMMIT');
        console.log('\n✅ Migration completed successfully!');

    } catch (error) {
        await client.query('ROLLBACK');
        console.error('\n❌ Migration failed:', error.message);
        console.error(error);
    } finally {
        client.release();
        await pool.end();
    }
}

runMigration();
