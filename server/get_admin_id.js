const { Pool } = require('pg');
const pool = new Pool({
    user: 'postgres',
    host: 'localhost',
    database: 'investrwandaapp',
    password: 'kagaba',
    port: 5174
});

async function getAdminId() {
    try {
        const result = await pool.query("SELECT id, email, role FROM users WHERE email = 'investrwanda@gmail.com'");
        console.log("Admin User:", result.rows[0]);
    } catch (err) {
        console.error(err);
    } finally {
        pool.end();
    }
}

getAdminId();
