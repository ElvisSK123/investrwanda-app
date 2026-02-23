const { Pool } = require('pg');
const fs = require('fs');
const path = require('path');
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
        console.log('Reading complete_schema.sql...');
        const schemaPath = path.join(__dirname, 'db', 'complete_schema.sql');
        const schema = fs.readFileSync(schemaPath, 'utf8');

        console.log('Executing schema...');
        await pool.query(schema);

        console.log('Schema executed successfully!');
    } catch (error) {
        console.error('Error executing schema:', error.message);
    } finally {
        await pool.end();
    }
}

runSchema();
