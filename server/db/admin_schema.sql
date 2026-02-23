-- Comprehensive Schema Extension for Admin Portal
-- Includes missing tables and new features

-- 1. Create enum for roles if needed, or just use strings (using strings for simplicity as per existing code)

-- 2. Investments Table
CREATE TABLE IF NOT EXISTS investments (
  id SERIAL PRIMARY KEY,
  listing_id INTEGER REFERENCES listings(id) ON DELETE SET NULL,
  investor_id INTEGER REFERENCES users(id) ON DELETE SET NULL,
  seller_id INTEGER REFERENCES users(id) ON DELETE SET NULL,
  amount NUMERIC(15, 2) NOT NULL,
  payment_method VARCHAR(50),
  status VARCHAR(50) DEFAULT 'initiated',
  transaction_ref VARCHAR(100),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 3. Inquiries Table
CREATE TABLE IF NOT EXISTS inquiries (
  id SERIAL PRIMARY KEY,
  listing_id INTEGER REFERENCES listings(id) ON DELETE CASCADE,
  investor_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
  seller_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
  subject VARCHAR(255),
  message TEXT,
  status VARCHAR(50) DEFAULT 'new',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 4. Favorites Table
CREATE TABLE IF NOT EXISTS favorites (
  id SERIAL PRIMARY KEY,
  user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
  listing_id INTEGER REFERENCES listings(id) ON DELETE CASCADE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  UNIQUE(user_id, listing_id)
);

-- 5. KYC Verifications Table
CREATE TABLE IF NOT EXISTS kyc_verifications (
  id SERIAL PRIMARY KEY,
  user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
  verification_type VARCHAR(50),
  status VARCHAR(50) DEFAULT 'pending',
  full_legal_name VARCHAR(255),
  nationality VARCHAR(100),
  country_of_residence VARCHAR(100),
  id_document_url VARCHAR(500),
  proof_of_address_url VARCHAR(500),
  verified_at TIMESTAMP,
  comments TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 6. Meetings Table
CREATE TABLE IF NOT EXISTS meetings (
  id SERIAL PRIMARY KEY,
  title VARCHAR(255) NOT NULL,
  host_id INTEGER REFERENCES users(id),
  guest_id INTEGER REFERENCES users(id),
  listing_id INTEGER REFERENCES listings(id),
  description TEXT,
  scheduled_at TIMESTAMP NOT NULL,
  duration_minutes INTEGER DEFAULT 30,
  meeting_link VARCHAR(500),
  meeting_type VARCHAR(50) DEFAULT 'video',
  location VARCHAR(500),
  status VARCHAR(50) DEFAULT 'pending',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 7. Audit Logs Table
CREATE TABLE IF NOT EXISTS audit_logs (
  id SERIAL PRIMARY KEY,
  user_id INTEGER REFERENCES users(id) ON DELETE SET NULL,
  action VARCHAR(255) NOT NULL,
  target_type VARCHAR(100),
  target_id INTEGER,
  details JSONB,
  ip_address VARCHAR(45),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 8. Platform Settings Table
CREATE TABLE IF NOT EXISTS platform_settings (
  key VARCHAR(100) PRIMARY KEY,
  value JSONB NOT NULL,
  description TEXT,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 9. Insert default settings
INSERT INTO platform_settings (key, value, description) VALUES
('maintenance_mode', '{"enabled": false}', 'Disable platform access for maintenance'),
('strict_kyc_mode', '{"enabled": true}', 'Require manual approval for all new investors'),
('admin_notifications', '{"mode": "Real-time"}', 'Frequency of admin email alerts')
ON CONFLICT (key) DO NOTHING;

-- 10. Add some sample users for management view if they don't exist
-- Note: password_hash should be a real hash, but here we just put a placeholder
-- This is just for demonstration if needed.
