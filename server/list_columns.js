const { Pool } = require('pg');
const pool = new Pool({
    user: 'postgres',
    host: 'localhost',
    database: 'investrwandaapp',
    password: 'kagaba',
    port: 5174
});

async function getColumns() {
    try {
        const tables = ['listings', 'listing_images', 'listing_documents', 'listing_team_members'];
        for (const table of tables) {
            const res = await pool.query(`SELECT column_name FROM information_schema.columns WHERE table_name = '${table}'`);
            console.log(`Table: ${table}`);
            res.rows.forEach(r => console.log(` - ${r.column_name}`));
            console.log('---');
        }
    } catch (err) {
        console.error(err);
    } finally {
        await pool.end();
    }
}

getColumns();
