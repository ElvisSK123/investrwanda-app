-- ============================================
-- Migration: Add missing columns for conversations, meetings, messages, notifications
-- ============================================

-- 1. Messages table: add conversation support columns
ALTER TABLE messages ADD COLUMN IF NOT EXISTS conversation_id INTEGER REFERENCES conversations(id) ON DELETE CASCADE;
ALTER TABLE messages ADD COLUMN IF NOT EXISTS message_type VARCHAR(50) DEFAULT 'text';
ALTER TABLE messages ADD COLUMN IF NOT EXISTS metadata JSONB;
ALTER TABLE messages ADD COLUMN IF NOT EXISTS read_at TIMESTAMP;
ALTER TABLE messages ADD COLUMN IF NOT EXISTS edited_at TIMESTAMP;
ALTER TABLE messages ADD COLUMN IF NOT EXISTS deleted_at TIMESTAMP;
ALTER TABLE messages ADD COLUMN IF NOT EXISTS attachment_url VARCHAR(500);
ALTER TABLE messages ADD COLUMN IF NOT EXISTS attachment_type VARCHAR(50);

-- 2. Meetings table: add missing columns
ALTER TABLE meetings ADD COLUMN IF NOT EXISTS description TEXT;
ALTER TABLE meetings ADD COLUMN IF NOT EXISTS updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP;
ALTER TABLE meetings ADD COLUMN IF NOT EXISTS meeting_password VARCHAR(100);
ALTER TABLE meetings ADD COLUMN IF NOT EXISTS notes TEXT;

-- 3. Notifications table: add related_id, related_type for linking
ALTER TABLE notifications ADD COLUMN IF NOT EXISTS related_id INTEGER;
ALTER TABLE notifications ADD COLUMN IF NOT EXISTS related_type VARCHAR(50);
ALTER TABLE notifications ADD COLUMN IF NOT EXISTS data JSONB;
ALTER TABLE notifications ADD COLUMN IF NOT EXISTS read_at TIMESTAMP;
ALTER TABLE notifications ADD COLUMN IF NOT EXISTS is_email_sent BOOLEAN DEFAULT FALSE;
ALTER TABLE notifications ADD COLUMN IF NOT EXISTS is_push_sent BOOLEAN DEFAULT FALSE;

-- 4. Conversations table: add subject and last_message_at
ALTER TABLE conversations ADD COLUMN IF NOT EXISTS subject VARCHAR(255);
ALTER TABLE conversations ADD COLUMN IF NOT EXISTS last_message_at TIMESTAMP;

-- 5. Conversation participants: add missing columns
ALTER TABLE conversation_participants ADD COLUMN IF NOT EXISTS last_read_at TIMESTAMP;
ALTER TABLE conversation_participants ADD COLUMN IF NOT EXISTS is_muted BOOLEAN DEFAULT FALSE;

-- 6. Meeting participants: add missing columns
ALTER TABLE meeting_participants ADD COLUMN IF NOT EXISTS responded_at TIMESTAMP;
ALTER TABLE meeting_participants ADD COLUMN IF NOT EXISTS attended BOOLEAN;

-- 7. Investments & Inquiries: drop seller_id (derived via listing's founder_id instead)
ALTER TABLE investments DROP COLUMN IF EXISTS seller_id;
ALTER TABLE inquiries DROP COLUMN IF EXISTS seller_id;

-- 8. Investments table: add columns for deal confirmation
ALTER TABLE investments ADD COLUMN IF NOT EXISTS investor_name VARCHAR(255);
ALTER TABLE investments ADD COLUMN IF NOT EXISTS investor_email VARCHAR(255);
ALTER TABLE investments ADD COLUMN IF NOT EXISTS deal_type VARCHAR(100);
ALTER TABLE investments ADD COLUMN IF NOT EXISTS confirmed_at TIMESTAMP;
ALTER TABLE investments ADD COLUMN IF NOT EXISTS notes TEXT;

-- 9. Link existing listings with NULL founder_id to the founder account
UPDATE listings
SET founder_id = (SELECT id FROM users WHERE email = 'investrwanda@gmail.com' LIMIT 1)
WHERE founder_id IS NULL
  AND (SELECT id FROM users WHERE email = 'investrwanda@gmail.com' LIMIT 1) IS NOT NULL;

-- Done
SELECT 'Migration completed successfully!' as status;
