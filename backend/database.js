const mysql = require('mysql2/promise');

const config = {
    host: process.env.DB_HOST || '127.0.0.1',
    port: process.env.DB_PORT ? Number(process.env.DB_PORT) : 3306,
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_NAME || 'investrwandaapp',
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0,
    multipleStatements: true,
    timezone: 'Z'
};

const mysqlPool = mysql.createPool(config);

function normalizeSql(sql) {
    let normalized = sql;

    // PostgreSQL-style placeholders ($1, $2, ...) -> MySQL (?)
    normalized = normalized.replace(/\$\d+/g, '?');

    // ILIKE is PostgreSQL-specific (MySQL default collations are usually case-insensitive)
    normalized = normalized.replace(/\bILIKE\b/gi, 'LIKE');

    // PostgreSQL interval literals -> MySQL syntax
    normalized = normalized.replace(/NOW\(\)\s*-\s*INTERVAL\s*'1\s*day'/gi, 'NOW() - INTERVAL 1 DAY');

    // ON CONFLICT ... DO NOTHING -> INSERT IGNORE
    if (/ON\s+CONFLICT[\s\S]*DO\s+NOTHING/i.test(normalized)) {
        normalized = normalized.replace(/\bINSERT\s+INTO\b/i, 'INSERT IGNORE INTO');
        normalized = normalized.replace(/\s+ON\s+CONFLICT[\s\S]*DO\s+NOTHING\s*$/i, '');
    }

    // ON CONFLICT (...) DO UPDATE SET -> ON DUPLICATE KEY UPDATE
    normalized = normalized.replace(
        /\s+ON\s+CONFLICT\s*\([^)]+\)\s*DO\s+UPDATE\s+SET\s+/i,
        ' ON DUPLICATE KEY UPDATE '
    );

    return normalized;
}

async function query(sql, params = [], callback) {
    try {
        const returningRegex = /\sRETURNING\s+([\s\S]+?)\s*$/i;
        const returningMatch = sql.match(returningRegex);
        const returningFields = returningMatch ? returningMatch[1].trim() : null;
        let sqlToRun = returningMatch ? sql.replace(returningRegex, '') : sql;
        sqlToRun = normalizeSql(sqlToRun);

        const [result] = await mysqlPool.query(sqlToRun, params);

        let rows = [];

        // SELECT statements
        if (Array.isArray(result)) {
            rows = result;
        } else if (returningFields) {
            // Best-effort emulation for RETURNING
            const tableMatch = sql.match(/\b(?:INSERT\s+INTO|UPDATE|DELETE\s+FROM)\s+([a-zA-Z0-9_]+)/i);
            const tableName = tableMatch ? tableMatch[1] : null;

            if (/^\s*INSERT\b/i.test(sql) && result.insertId && tableName) {
                const fields = returningFields === '*' ? '*' : returningFields;
                const [selectRows] = await mysqlPool.query(
                    `SELECT ${fields} FROM ${tableName} WHERE id = ? LIMIT 1`,
                    [result.insertId]
                );
                rows = selectRows;
            } else if (/^\s*UPDATE\b/i.test(sql) && tableName) {
                const idParam = params[params.length - 1];
                if (idParam !== undefined) {
                    const fields = returningFields === '*' ? '*' : returningFields;
                    const [selectRows] = await mysqlPool.query(
                        `SELECT ${fields} FROM ${tableName} WHERE id = ? LIMIT 1`,
                        [idParam]
                    );
                    rows = selectRows;
                }
            } else if (/^\s*DELETE\b/i.test(sql)) {
                // For DELETE ... RETURNING used mainly as existence check
                rows = result.affectedRows > 0 ? [{ id: params[0] }] : [];
            }
        }

        const payload = {
            rows,
            rowCount: Array.isArray(result) ? rows.length : (result.affectedRows || 0)
        };

        if (typeof callback === 'function') {
            callback(null, payload);
            return;
        }

        return payload;
    } catch (error) {
        if (typeof callback === 'function') {
            callback(error);
            return;
        }
        throw error;
    }
}

// Test connection
query('SELECT NOW() AS now')
    .then((res) => {
        console.log('Database connected successfully:', res.rows[0]);
    })
    .catch((err) => {
        console.error('Database connection error:', err.message);
    });

module.exports = {
    query,
    end: () => mysqlPool.end()
};
