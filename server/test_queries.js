const { Pool } = require('pg');
require('dotenv').config();

const pool = new Pool({
    user: process.env.DB_USER || 'postgres',
    host: process.env.DB_HOST || 'localhost',
    database: process.env.DB_NAME || 'investrwanda',
    password: process.env.DB_PASSWORD || 'postgres',
    port: parseInt(process.env.DB_PORT || '5432')
});

async function test() {
    try {
        const q1 = `
            SELECT m.*, 
                   l.title as listing_title, l.organization_name as company_name, l.cover_image_url as listing_image,
                   host.full_name as host_name, host.email as host_email, host.avatar_url as host_avatar,
                   guest.full_name as guest_name, guest.email as guest_email, guest.avatar_url as guest_avatar
            FROM meetings m
            LEFT JOIN listings l ON m.listing_id = l.id
            LEFT JOIN users host ON m.host_id = host.id
            LEFT JOIN users guest ON m.guest_id = guest.id
            LIMIT 1
    `;
        await pool.query(q1);
        console.log("Q1 Meetings works");
    } catch (e) { console.error("Q1 Meetings failed:", e.message); }

    try {
        const q2 = `
            SELECT DISTINCT ON (c.id) c.*,
                   u.id as other_user_id,
                   u.full_name as other_user_name,
                   u.avatar_url as other_user_avatar,
                   u.email as other_user_email,
                   l.title as listing_title,
                   l.organization_name as listing_company,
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
    `;
        await pool.query(q2);
        console.log("Q2 Convo works");
    } catch (e) { console.error("Q2 Convo failed:", e.message); }

    pool.end();
}
test();
