const { Pool } = require('pg');
require('dotenv').config();

const pool = new Pool({
    user: process.env.DB_USER || 'postgres',
    host: process.env.DB_HOST || 'localhost',
    database: process.env.DB_NAME || 'investrwanda',
    password: process.env.DB_PASSWORD || 'postgres',
    port: parseInt(process.env.DB_PORT || '5432')
});

pool.query("SELECT table_name FROM information_schema.tables WHERE table_schema='public'")
    .then(res => console.log(res.rows.map(r => r.table_name).join(', ')))
    .catch(err => console.error(err))
    .finally(() => pool.end());
