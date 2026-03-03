const { Client } = require('pg');
const fs = require('fs');
const env = fs.readFileSync('.env', 'utf-8');
const config = {};
env.split('\n').filter(l => l && !l.startsWith('#')).forEach(l => {
    const [k, ...v] = l.split('=');
    if (k) config[k.trim()] = v.join('=').trim();
});
const client = new Client({
    user: config.DB_USER || 'postgres',
    password: config.DB_PASSWORD,
    host: config.DB_HOST || 'localhost',
    port: parseInt(config.DB_PORT || '5432'),
    database: config.DB_NAME
});
client.connect().then(async () => {
    await client.query(`DELETE FROM meeting_participants`);
    await client.query(`DELETE FROM meetings`);
    console.log("All meetings deleted.");
    client.end();
}).catch(e => {
    console.error(e);
    process.exit(1);
});
