require('dotenv').config();
const pool = require('./database');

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
