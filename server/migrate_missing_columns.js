const { Pool } = require('pg');

const pool = new Pool({
    user: 'postgres',
    host: 'localhost',
    database: 'investrwandaapp',
    password: 'kagaba',
    port: 5174
});

async function migrate() {
    try {
        console.log('Starting migration...');

        const alterQueries = [
            'ALTER TABLE listings ADD COLUMN IF NOT EXISTS solution TEXT',
            'ALTER TABLE listings ADD COLUMN IF NOT EXISTS revenue_year1 VARCHAR(100)',
            'ALTER TABLE listings ADD COLUMN IF NOT EXISTS revenue_year2 VARCHAR(100)',
            'ALTER TABLE listings ADD COLUMN IF NOT EXISTS revenue_year3 VARCHAR(100)',
            'ALTER TABLE listings ADD COLUMN IF NOT EXISTS break_even_timeline VARCHAR(255)',
            'ALTER TABLE listings ADD COLUMN IF NOT EXISTS use_of_funds TEXT',
            'ALTER TABLE listings ADD COLUMN IF NOT EXISTS reporting_frequency VARCHAR(100)',
            'ALTER TABLE listings ADD COLUMN IF NOT EXISTS structure_type VARCHAR(100)',
            'ALTER TABLE listings ADD COLUMN IF NOT EXISTS performance_summary TEXT',
            'ALTER TABLE listings ADD COLUMN IF NOT EXISTS growth VARCHAR(100)',
            'ALTER TABLE listings ADD COLUMN IF NOT EXISTS margin VARCHAR(100)',
            'ALTER TABLE listings ADD COLUMN IF NOT EXISTS forecast VARCHAR(255)'
        ];

        for (const query of alterQueries) {
            console.log(`Executing: ${query}`);
            await pool.query(query);
        }

        console.log('Migration completed successfully.');
    } catch (err) {
        console.error('Migration failed:', err);
    } finally {
        await pool.end();
    }
}

migrate();
