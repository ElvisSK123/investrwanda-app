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
        console.log('Starting migration for all missing columns...');

        const columns = [
            'title VARCHAR(255)',
            'category VARCHAR(100)',
            'investment_type VARCHAR(100)',
            'description TEXT',
            'pitch_description TEXT',
            'province VARCHAR(100)',
            'district VARCHAR(100)',
            'sector VARCHAR(100)',
            'cell VARCHAR(100)',
            'village VARCHAR(100)',
            'year_established VARCHAR(10)',
            'employees VARCHAR(50)',
            'asking_price VARCHAR(100)',
            'roi VARCHAR(50)',
            'annual_revenue VARCHAR(100)',
            'project_analysis TEXT',
            'founder_id INTEGER',
            'status VARCHAR(50)',
            'risk_level VARCHAR(50)',
            'city_area VARCHAR(255)',
            'founder_name VARCHAR(255)',
            'founder_email VARCHAR(255)',
            'founder_phone VARCHAR(50)',
            'founder_bio TEXT',
            'pitch_video_url VARCHAR(500)',
            'cover_image_url VARCHAR(500)',
            'business_plan_url VARCHAR(500)',
            'funding_needed VARCHAR(100)',
            'expected_roi VARCHAR(50)',
            'bank_statements_url VARCHAR(500)',
            'financial_statements_url VARCHAR(500)',
            'problem_solution TEXT',
            'solution TEXT',
            'value_proposition TEXT',
            'competitive_advantage TEXT',
            'product_description TEXT',
            'market_opportunity TEXT',
            'expansion_vision TEXT',
            'valuation VARCHAR(100)',
            'minimum_investment VARCHAR(100)',
            'investment_duration VARCHAR(100)',
            'financials_growth VARCHAR(100)',
            'financials_margin VARCHAR(100)',
            'financials_forecast VARCHAR(255)',
            'financials_summary TEXT',
            'track_record TEXT',
            'organization_type VARCHAR(100)',
            'organization_name VARCHAR(255)',
            'revenue_year1 VARCHAR(100)',
            'revenue_year2 VARCHAR(100)',
            'revenue_year3 VARCHAR(100)',
            'break_even_timeline VARCHAR(255)',
            'use_of_funds TEXT',
            'reporting_frequency VARCHAR(100)',
            'structure_type VARCHAR(100)',
            'views INTEGER DEFAULT 0',
            'created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP',
            'updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP'
        ];

        for (const col of columns) {
            const colName = col.split(' ')[0];
            const query = `ALTER TABLE listings ADD COLUMN IF NOT EXISTS ${col}`;
            try {
                await pool.query(query);
            } catch (err) {
                console.error(`Error adding ${colName}:`, err.message);
            }
        }

        console.log('Migration completed successfully.');
    } catch (err) {
        console.error('Migration failed:', err);
    } finally {
        await pool.end();
    }
}

migrate();
