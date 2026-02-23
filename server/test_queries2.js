const fs = require('fs');
const { Pool } = require('pg');
require('dotenv').config();

const pool = new Pool({
    user: process.env.DB_USER || 'postgres',
    host: process.env.DB_HOST || 'localhost',
    database: process.env.DB_NAME || 'investrwanda',
    password: process.env.DB_PASSWORD || 'postgres',
    port: parseInt(process.env.DB_PORT || '5432')
});

async function runTest() {
    try {
        const q2 = `
            SELECT DISTINCT ON (c.id) c.*,
                   u.id as other_user_id,
                   u.full_name as other_user_name,
                   u.avatar_url as other_user_avatar,
                   u.email as other_user_email,
                   l.title as listing_title,
                   (SELECT COUNT(*) FROM messages m 
                    WHERE m.conversation_id = c.id 
                    AND m.sender_id != 1 
                    AND m.read_at IS NULL) as unread_count,
                   (SELECT content FROM messages m 
                    WHERE m.conversation_id = c.id 
                    ORDER BY m.created_at DESC LIMIT 1) as last_message,
                   (SELECT created_at FROM messages m 
                    WHERE m.conversation_id = c.id 
                    ORDER BY m.created_at DESC LIMIT 1) as last_message_at
            FROM conversations c
            JOIN conversation_participants cp ON c.id = cp.conversation_id
            JOIN conversation_participants cp2 ON c.id = cp2.conversation_id AND cp2.user_id != 1
            JOIN users u ON cp2.user_id = u.id
            LEFT JOIN listings l ON c.listing_id = l.id
            WHERE cp.user_id = 1 AND cp.left_at IS NULL
            ORDER BY c.id, last_message_at DESC NULLS LAST
            LIMIT 20 OFFSET 0
    `;
        const res2 = await pool.query(q2);
        fs.writeFileSync('error_log.txt', "CONVERSATIONS WORK");
    } catch (e) {
        fs.writeFileSync('error_log.txt', "CONVERSATIONS FAIL DETAILS: " + e.message);
    }

    pool.end();
}

runTest();
