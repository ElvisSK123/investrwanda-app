const fs = require('fs');
const path = require('path');

/**
 * Automatically initializes the database by executing schema files.
 * @param {Object} pool - The database connection pool.
 */
const initializeDatabase = async (pool) => {
    console.log('Starting check for missing database tables...');

    const schemaFiles = [
        'user_schema.mysql.sql',
        'admin_schema.mysql.sql',
        'schema.mysql.sql',
        'messages_schema.mysql.sql',
        'complete_schema.mysql.sql'
    ];

    const dbDir = path.join(__dirname, 'db');

    for (const fileName of schemaFiles) {
        const filePath = path.join(dbDir, fileName);

        if (!fs.existsSync(filePath)) {
            console.warn(`Schema file not found: ${fileName} - skipping.`);
            continue;
        }

        try {
            const sql = fs.readFileSync(filePath, 'utf8');
            // Split by semicolon to execute individual statements
            // Note: This is a simple splitter; it won't handle complex procedures/triggers correctly,
            // but for standard CREATE TABLE statements it's generally fine.
            const statements = sql
                .split(';')
                .map(s => s.trim())
                .filter(s => s.length > 0);

            for (let statement of statements) {
                try {
                    await pool.query(statement);
                } catch (err) {
                    // Ignore errors if they are about tables already existing (IF NOT EXISTS should handle this anyway)
                    // but log it just in case it's something else.
                    if (!err.message.includes('already exists') && !err.message.includes('Duplicate column name')) {
                        console.error(`Error executing statement in ${fileName}:`, err.message);
                    }
                }
            }
            console.log(`Schema file processed: ${fileName}`);
        } catch (err) {
            console.error(`Failed to process schema file ${fileName}:`, err.message);
        }
    }

    console.log('Database initialization check complete.');
};

module.exports = { initializeDatabase };
