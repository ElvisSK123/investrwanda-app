const { Pool } = require('pg');
const pool = new Pool({ user: 'postgres', host: 'localhost', database: 'investrwandaapp', password: 'kagaba', port: 5174 });

async function main() {
  try {
    // List tables
    const tables = await pool.query("SELECT tablename FROM pg_tables WHERE schemaname='public' ORDER BY tablename");
    console.log('=== EXISTING TABLES ===');
    console.log(tables.rows.map(x => x.tablename).join('\n'));
    
    // Check messages table columns
    const msgCols = await pool.query("SELECT column_name FROM information_schema.columns WHERE table_name='messages' ORDER BY ordinal_position");
    console.log('\n=== MESSAGES TABLE COLUMNS ===');
    console.log(msgCols.rows.map(x => x.column_name).join('\n'));
    
    // Check meetings table columns
    const meetCols = await pool.query("SELECT column_name FROM information_schema.columns WHERE table_name='meetings' ORDER BY ordinal_position");
    console.log('\n=== MEETINGS TABLE COLUMNS ===');
    console.log(meetCols.rows.map(x => x.column_name).join('\n'));
    
    // Check notifications table columns
    const notifCols = await pool.query("SELECT column_name FROM information_schema.columns WHERE table_name='notifications' ORDER BY ordinal_position");
    console.log('\n=== NOTIFICATIONS TABLE COLUMNS ===');
    console.log(notifCols.rows.map(x => x.column_name).join('\n'));

    // Check listings table - specifically founder_id
    const listCols = await pool.query("SELECT column_name FROM information_schema.columns WHERE table_name='listings' ORDER BY ordinal_position");
    console.log('\n=== LISTINGS TABLE COLUMNS ===');
    console.log(listCols.rows.map(x => x.column_name).join('\n'));

    // Check users
    const users = await pool.query("SELECT id, email, role, full_name FROM users LIMIT 10");
    console.log('\n=== USERS ===');
    console.log(JSON.stringify(users.rows, null, 2));

    // Check listings founder_id values
    const listings = await pool.query("SELECT id, title, founder_id FROM listings LIMIT 5");
    console.log('\n=== LISTINGS (founder_id) ===');
    console.log(JSON.stringify(listings.rows, null, 2));

    // Check conversation_participants columns
    const cpCols = await pool.query("SELECT column_name FROM information_schema.columns WHERE table_name='conversation_participants' ORDER BY ordinal_position");
    console.log('\n=== CONVERSATION_PARTICIPANTS COLUMNS ===');
    console.log(cpCols.rows.map(x => x.column_name).join('\n'));

    // Check meeting_participants columns
    const mpCols = await pool.query("SELECT column_name FROM information_schema.columns WHERE table_name='meeting_participants' ORDER BY ordinal_position");
    console.log('\n=== MEETING_PARTICIPANTS COLUMNS ===');
    console.log(mpCols.rows.map(x => x.column_name).join('\n'));

    // Check conversations columns
    const convCols = await pool.query("SELECT column_name FROM information_schema.columns WHERE table_name='conversations' ORDER BY ordinal_position");
    console.log('\n=== CONVERSATIONS COLUMNS ===');
    console.log(convCols.rows.map(x => x.column_name).join('\n'));

    // Check users columns
    const userCols = await pool.query("SELECT column_name FROM information_schema.columns WHERE table_name='users' ORDER BY ordinal_position");
    console.log('\n=== USERS COLUMNS ===');
    console.log(userCols.rows.map(x => x.column_name).join('\n'));

    // Check user id=24 (founder of listing)
    const founder = await pool.query("SELECT id, email, role, full_name FROM users WHERE id = 24");
    console.log('\n=== USER ID=24 (FOUNDER) ===');
    console.log(JSON.stringify(founder.rows, null, 2));

    // Check all users with id > 20
    const recentUsers = await pool.query("SELECT id, email, role, full_name FROM users WHERE id > 15 ORDER BY id");
    console.log('\n=== RECENT USERS ===');
    console.log(JSON.stringify(recentUsers.rows, null, 2));

  } catch (e) {
    console.error('Error:', e.message);
  } finally {
    pool.end();
  }
}
main();
