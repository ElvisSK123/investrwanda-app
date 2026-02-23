const { Pool } = require('pg');
const pool = new Pool({
    user: 'postgres',
    host: 'localhost',
    database: 'investrwandaapp',
    password: 'kagaba',
    port: 5174,
});

async function checkCoords() {
    try {
        const res = await pool.query(`SELECT id, title, province, district, sector, cell, village, latitude, longitude FROM listings ORDER BY created_at DESC LIMIT 5`);
        console.log("DB Listings:", res.rows);
    } catch (e) {
        console.error(e);
    } finally {
        pool.end();
    }
}

checkCoords();
