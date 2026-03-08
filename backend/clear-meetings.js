const mysql = require('mysql2/promise');
const fs = require('fs');
const env = fs.readFileSync('.env', 'utf-8');
const config = {};
env.split('\n').filter(l => l && !l.startsWith('#')).forEach(l => {
    const [k, ...v] = l.split('=');
    if (k) config[k.trim()] = v.join('=').trim();
});
const clientConfig = {
    user: config.DB_USER || 'root',
    password: config.DB_PASSWORD,
    host: config.DB_HOST || '127.0.0.1',
    port: parseInt(config.DB_PORT || '3306'),
    database: config.DB_NAME
};

mysql.createConnection(clientConfig).then(async (conn) => {
    await conn.query('DELETE FROM meeting_participants');
    await conn.query('DELETE FROM meetings');
    console.log('All meetings deleted.');
    await conn.end();
}).catch((e) => {
    console.error(e);
    process.exit(1);
});
