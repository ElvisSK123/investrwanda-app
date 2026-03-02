require('dotenv').config();
const { Pool } = require('pg');
const fs = require('fs');
const path = require('path');

const pool = new Pool({
    user: process.env.DB_USER || 'postgres',
    host: process.env.DB_HOST || 'localhost',
    database: process.env.DB_NAME || 'investrwandaapp',
    password: process.env.DB_PASSWORD || 'kagaba',
    port: process.env.DB_PORT ? Number(process.env.DB_PORT) : 5174
});

async function runMigration() {
    try {
        console.log('Starting schema migration...');

        const schemaPath = path.join(__dirname, 'db', 'complete_schema.sql');
        const schemaQuery = fs.readFileSync(schemaPath, 'utf8');

        await pool.query(schemaQuery);
        console.log('✅ COMPLETE SCHEMA MIGRATION: Migration run successfully!');
    } catch (err) {
        console.error('Error running migration:', err);
    } finally {
        await pool.end();
    }
}

runMigration();
