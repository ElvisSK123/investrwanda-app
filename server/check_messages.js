const { Pool } = require('pg');
require('dotenv').config();

const pool = new Pool({
    user: process.env.DB_USER || 'postgres',
    host: process.env.DB_HOST || 'localhost',
    database: process.env.DB_NAME || 'investrwanda',
    password: process.env.DB_PASSWORD || 'postgres',
    port: parseInt(process.env.DB_PORT || '5432')
});

async function run() {
    try {
        const res = await pool.query("SELECT table_name FROM information_schema.tables WHERE table_schema='public' AND table_name = 'messages'");
        console.log('Messages table check:', res.rows);

        if (res.rows.length === 0) {
            console.log('Messages table does not exist. Please create it.');
        } else {
            const cols = await pool.query("SELECT column_name, data_type FROM information_schema.columns WHERE table_schema='public' AND table_name = 'messages'");
            console.log('Columns:', cols.rows);
        }
    } catch (e) {
        console.error(e);
    } finally {
        pool.end();
    }
}
run();
