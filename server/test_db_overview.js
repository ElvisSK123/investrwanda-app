const { Pool } = require('pg');
const pool = new Pool({
    user: 'postgres',
    host: 'localhost',
    database: 'investrwandaapp',
    password: 'kagaba',
    port: 5174,
});

async function checkOverviewData() {
    try {
        const res = await pool.query(`
      SELECT 
        id, 
        title, 
        description, 
        problem, 
        solution, 
        value_proposition, 
        competitive_advantage, 
        product_description, 
        market_opportunity, 
        expansion_vision 
      FROM listings 
      ORDER BY created_at DESC 
      LIMIT 2
    `);
        console.log("DB Overview Data:", JSON.stringify(res.rows, null, 2));
    } catch (e) {
        console.error(e);
    } finally {
        pool.end();
    }
}

checkOverviewData();
