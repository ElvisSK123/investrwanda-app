require('dotenv').config();
const mysql = require('mysql2/promise');

// Ensure required environment variables exist
if (!process.env.MYSQL_URL) {
    console.warn("WARNING: Missing MYSQL_URL environment variable.");
}

const urlDB = process.env.MYSQL_URL;

const config = {
    uri: urlDB,
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0,
    multipleStatements: true,
    timezone: 'Z'
};

const mysqlPool = mysql.createPool(config);

function normalizeSql(sql) {
    let normalized = sql;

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

        // --- Enhanced Placeholder Normalization ---
        // Find all $1, $2... placeholders
        const placeholders = sqlToRun.match(/\$\d+/g);
        let finalizedParams = params;

        if (placeholders) {
            finalizedParams = [];
            // For each placeholder found in the SQL string, map it to the corresponding param index
            // $1 -> params[0], $2 -> params[1], etc.
            placeholders.forEach(ph => {
                const index = parseInt(ph.substring(1)) - 1;
                if (index < params.length) {
                    finalizedParams.push(params[index]);
                } else {
                    // Placeholder out of bounds, push null to prevent crash (mysql will fail anyway)
                    finalizedParams.push(null);
                }
            });
            // Replace all $N with ?
            sqlToRun = sqlToRun.replace(/\$\d+/g, '?');
        }

        sqlToRun = normalizeSql(sqlToRun);

        const [result] = await mysqlPool.query(sqlToRun, finalizedParams);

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
