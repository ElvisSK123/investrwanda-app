const { Pool } = require('pg');
const fs = require('fs');
const pool = new Pool({
    user: 'postgres',
    host: 'localhost',
    database: 'investrwandaapp',
    password: 'kagaba',
    port: 5174,
});

async function checkSchema() {
    try {
        const dataRes = await pool.query(`
      SELECT 
        id, 
        title,
        problem_solution,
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
        fs.writeFileSync('db_data.json', JSON.stringify(dataRes.rows, null, 2));
        console.log("Wrote to db_data.json");
    } catch (e) {
        console.error(e);
    } finally {
        pool.end();
    }
}

checkSchema();
