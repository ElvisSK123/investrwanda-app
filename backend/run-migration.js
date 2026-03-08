require('dotenv').config();
const fs = require('fs');
const path = require('path');
const pool = require('./database');

async function runMigration() {
    try {
        console.log('Starting schema migration...');

        const schemaPath = path.join(__dirname, 'db', 'complete_schema.mysql.sql');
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
