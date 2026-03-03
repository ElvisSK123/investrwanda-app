const { Pool } = require('pg');

// Note: dotenv is loaded in index.js before this module
const config = process.env.DATABASE_URL
    ? {
        connectionString: process.env.DATABASE_URL,
        ssl: {
            rejectUnauthorized: false
        }
    }
    : {
        user: process.env.DB_USER || 'postgres',
        host: process.env.DB_HOST || 'localhost',
        database: process.env.DB_NAME || 'investrwandaapp',
        password: process.env.DB_PASSWORD || 'kagaba',
        port: process.env.DB_PORT ? Number(process.env.DB_PORT) : 5174
    };

const pool = new Pool(config);

// Test connection
pool.query('SELECT NOW()', (err, res) => {
    if (err) {
        console.error('Database connection error:', err);
    } else {
        console.log('Database connected successfully:', res.rows);
    }
});

module.exports = pool;
