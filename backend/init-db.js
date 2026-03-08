const fs = require('fs');
const path = require('path');
require('dotenv').config();
const pool = require('./database');

async function initializeDatabase() {
    try {
        console.log('Connecting to database...');

        const schemaPath = path.join(__dirname, 'db', 'schema.mysql.sql');
        const userSchemaPath = path.join(__dirname, 'db', 'user_schema.mysql.sql');
        const adminSchemaPath = path.join(__dirname, 'db', 'admin_schema.mysql.sql');
        const messagesSchemaPath = path.join(__dirname, 'db', 'messages_schema.mysql.sql');

        console.log('Reading schemas...');
        const userSchema = fs.readFileSync(userSchemaPath, 'utf8');
        const schema = fs.readFileSync(schemaPath, 'utf8');
        const adminSchema = fs.readFileSync(adminSchemaPath, 'utf8');
        const messagesSchema = fs.readFileSync(messagesSchemaPath, 'utf8');

        console.log('Executing schemas...');
        // 1. Create Users Table first (dependencies)
        await pool.query(userSchema);
        // 2. Create Core Tables (listings, etc)
        await pool.query(schema);
        // 3. Create Admin Tables (depend on users/listings)
        await pool.query(adminSchema);
        // 4. Create Messages Table
        await pool.query(messagesSchema);

        console.log('Database initialized successfully!');
        console.log('Tables created:');
        console.log('  - users');
        console.log('  - listings');
        console.log('  - listing_images');
        console.log('  - listing_documents');
        console.log('  - admin tables');
        console.log('\nSample data inserted.');
    } catch (error) {
        console.error('Error initializing database:', error.message);
        process.exit(1);
    } finally {
        await pool.end();
    }
}

initializeDatabase();
