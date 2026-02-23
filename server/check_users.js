const { Pool } = require('pg');
require('dotenv').config();

const pool = new Pool({
    user: process.env.DB_USER || 'postgres',
    host: process.env.DB_HOST || 'localhost',
    database: process.env.DB_NAME || 'investrwandaapp',
    password: process.env.DB_PASSWORD || 'kagaba',
    port: process.env.DB_PORT ? Number(process.env.DB_PORT) : 5174
});

async function checkUsers() {
    try {
        const res = await pool.query("SELECT column_name FROM information_schema.columns WHERE table_name = 'users'");
        console.log('Columns in users table:', res.rows.map(r => r.column_name).join(', '));

        const userCount = await pool.query("SELECT COUNT(*) FROM users");
        console.log('Total users count:', userCount.rows[0].count);

        const sampleUsers = await pool.query("SELECT * FROM users LIMIT 5");
        console.log('Sample users data:', JSON.stringify(sampleUsers.rows, null, 2));
    } catch (err) {
        console.error('Error checking users:', err);
    } finally {
        await pool.end();
    }
}

checkUsers();
