require('dotenv').config();
const { Pool } = require('pg');
const pool = new Pool({
    user: process.env.DB_USER || 'postgres',
    host: process.env.DB_HOST || 'localhost',
    database: process.env.DB_NAME || 'investrwandaapp',
    password: process.env.DB_PASSWORD || 'kagaba',
    port: process.env.DB_PORT ? Number(process.env.DB_PORT) : 5174
});

async function run() {
    try {
        const res = await pool.query('SELECT id, title, status, asking_price, funding_needed FROM listings ORDER BY id DESC LIMIT 5');
        console.log(JSON.stringify(res.rows, null, 2));
    } catch (err) {
        console.error(err);
    } finally {
        await pool.end();
    }
}
run();
