const { Pool } = require('pg');
require('dotenv').config();

const pool = new Pool({
    user: process.env.DB_USER || 'postgres',
    host: process.env.DB_HOST || 'localhost',
    database: process.env.DB_NAME || 'investrwanda',
    password: process.env.DB_PASSWORD || 'postgres',
    port: parseInt(process.env.DB_PORT || '5432')
});

pool.query("SELECT column_name FROM information_schema.columns WHERE table_name='listings'")
    .then(res => console.log(res.rows.filter(r => r.column_name.includes('company') || r.column_name.includes('organization') || r.column_name.includes('image'))))
    .catch(err => console.error(err))
    .finally(() => pool.end());
