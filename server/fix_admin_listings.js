const { Pool } = require('pg');
require('dotenv').config();

const pool = new Pool({
    user: process.env.DB_USER || 'postgres',
    host: process.env.DB_HOST || 'localhost',
    database: process.env.DB_NAME || 'investrwandaapp',
    password: process.env.DB_PASSWORD || 'kagaba',
    port: process.env.DB_PORT ? Number(process.env.DB_PORT) : 5174
});

async function run() {
    try {
        const res = await pool.query("SELECT id FROM users WHERE email = 'investrwanda@gmail.com'");
        if (res.rows.length > 0) {
            const founderId = res.rows[0].id;
            console.log('Founder ID:', founderId);

            const updateRes = await pool.query('UPDATE listings SET founder_id = $1 RETURNING id', [founderId]);
            console.log('Updated listings founder_id:', updateRes.rowCount);

            const colRes = await pool.query("SELECT column_name FROM information_schema.columns WHERE table_name='listings' AND column_name='user_id'");
            if (colRes.rows.length === 0) {
                console.log('Adding user_id column...');
                await pool.query('ALTER TABLE listings ADD COLUMN IF NOT EXISTS user_id INTEGER');
            }
            const updateRes2 = await pool.query('UPDATE listings SET user_id = $1', [founderId]);
            console.log('Updated listings user_id:', updateRes2.rowCount);

        } else {
            console.log('User investrwanda@gmail.com not found!');
        }
    } catch (e) {
        console.error(e);
    } finally {
        pool.end();
    }
}
run();
