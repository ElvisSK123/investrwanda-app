const path = require('path');
const dotenv = require('dotenv');

// Load env vars from server/.env
dotenv.config({ path: path.join(__dirname, '.env') });

const pool = require('./database');
const bcrypt = require('bcrypt');

const createAdminsTable = async () => {
    try {
        console.log(`Connecting to DB at ${process.env.DB_HOST}:${process.env.DB_PORT}...`);
        console.log('Creating admins table...');

        await pool.query(`
            CREATE TABLE IF NOT EXISTS admins (
                id SERIAL PRIMARY KEY,
                name VARCHAR(255) NOT NULL,
                email VARCHAR(255) UNIQUE NOT NULL,
                password_hash VARCHAR(255) NOT NULL,
                role VARCHAR(50) DEFAULT 'Super Admin',
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                last_login TIMESTAMP
            );
        `);

        // Check if default admin exists
        const res = await pool.query("SELECT * FROM admins WHERE email = 'admin@invest.gov.rw'");

        if (res.rows.length === 0) {
            console.log('Seeding default admin...');
            const hashedPassword = await bcrypt.hash('Admin@123', 10);

            await pool.query(`
                INSERT INTO admins (name, email, password_hash, role)
                VALUES ($1, $2, $3, $4)
            `, ['System Administrator', 'admin@invest.gov.rw', hashedPassword, 'Super Admin']);

            console.log('Default admin created: admin@invest.gov.rw / Admin@123');
        } else {
            console.log('Default admin already exists.');
        }

        console.log('Admins table setup complete.');
        process.exit(0);
    } catch (err) {
        console.error('Error setting up admins table:', err);
        process.exit(1);
    }
};

createAdminsTable();
