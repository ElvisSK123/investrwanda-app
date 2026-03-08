require('dotenv').config();
const pool = require('./database');

async function checkCols() {
    try {
        const res = await pool.query('SELECT column_name FROM information_schema.columns WHERE table_name = ?', ['listings']);
        console.log(res.rows.map(r => r.column_name).join(', '));
    } catch (err) {
        console.error(err);
    } finally {
        await pool.end();
    }
}
checkCols();
