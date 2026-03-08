CREATE TABLE IF NOT EXISTS listings (
  id INT AUTO_INCREMENT PRIMARY KEY,
  title VARCHAR(255) NOT NULL,
  category VARCHAR(100),
  investment_type VARCHAR(100),
  description TEXT,
  pitch_description TEXT,
  province VARCHAR(100),
  district VARCHAR(100),
  sector VARCHAR(100),
  cell VARCHAR(100),
  village VARCHAR(100),
  year_established VARCHAR(10),
  employees VARCHAR(50),
  asking_price VARCHAR(100),
  roi VARCHAR(50),
  annual_revenue VARCHAR(100),
  project_analysis TEXT,
  status VARCHAR(50) DEFAULT 'Pending Review',
  founder_id INT,
  risk_level VARCHAR(50),
  city_area VARCHAR(255),
  founder_name VARCHAR(255),
  founder_email VARCHAR(255),
  founder_phone VARCHAR(50),
  founder_bio TEXT,
  pitch_video_url VARCHAR(500),
  cover_image_url VARCHAR(500),
  business_plan_url VARCHAR(500),
  funding_needed VARCHAR(100),
  expected_roi VARCHAR(50),
  bank_statements_url VARCHAR(500),
  financial_statements_url VARCHAR(500),
  problem_solution TEXT,
  solution TEXT,
  value_proposition TEXT,
  competitive_advantage TEXT,
  product_description TEXT,
  market_opportunity TEXT,
  expansion_vision TEXT,
  valuation VARCHAR(100),
  minimum_investment VARCHAR(100),
  investment_duration VARCHAR(100),
  financials_growth VARCHAR(100),
  financials_margin VARCHAR(100),
  financials_forecast VARCHAR(255),
  financials_summary TEXT,
  track_record TEXT,
  organization_type VARCHAR(100),
  organization_name VARCHAR(255),
  revenue_year1 VARCHAR(100),
  revenue_year2 VARCHAR(100),
  revenue_year3 VARCHAR(100),
  break_even_timeline VARCHAR(255),
  use_of_funds TEXT,
  reporting_frequency VARCHAR(100),
  structure_type VARCHAR(100),
  timeline_milestone TEXT,
  revenue_model TEXT,
  latitude DECIMAL(10, 8),
  longitude DECIMAL(11, 8),
  views INT DEFAULT 0,
  saves_count INT DEFAULT 0,
  inquiries_count INT DEFAULT 0,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS listing_images (
  id INT AUTO_INCREMENT PRIMARY KEY,
  listing_id INT NOT NULL,
  image_url VARCHAR(500) NOT NULL,
  is_primary TINYINT(1) DEFAULT 0,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS listing_documents (
  id INT AUTO_INCREMENT PRIMARY KEY,
  listing_id INT NOT NULL,
  document_type VARCHAR(100),
  document_url VARCHAR(500) NOT NULL,
  file_name VARCHAR(255),
  file_size INT,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS listing_team_members (
  id INT AUTO_INCREMENT PRIMARY KEY,
  listing_id INT NOT NULL,
  name VARCHAR(255) NOT NULL,
  role VARCHAR(100),
  experience TEXT,
  image_url VARCHAR(500),
  skills VARCHAR(500),
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS investments (
  id INT AUTO_INCREMENT PRIMARY KEY,
  listing_id INT NOT NULL,
  investor_id INT NULL,
  amount DECIMAL(15, 2),
  payment_method VARCHAR(100),
  status VARCHAR(50) DEFAULT 'initiated',
  investor_name VARCHAR(255),
  investor_email VARCHAR(255),
  deal_type VARCHAR(100),
  confirmed_at DATETIME NULL,
  notes TEXT,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS inquiries (
  id INT AUTO_INCREMENT PRIMARY KEY,
  listing_id INT NOT NULL,
  investor_id INT NOT NULL,
  message TEXT,
  status VARCHAR(50) DEFAULT 'pending',
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS favorites (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  listing_id INT NOT NULL,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS saved_listings (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  listing_id INT NOT NULL,
  notes TEXT,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  UNIQUE KEY unique_saved_listing (user_id, listing_id)
);

CREATE TABLE IF NOT EXISTS notifications (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  type VARCHAR(100),
  title VARCHAR(255),
  message TEXT,
  related_id INT NULL,
  related_type VARCHAR(100),
  is_read TINYINT(1) DEFAULT 0,
  is_email_sent TINYINT(1) DEFAULT 0,
  is_push_sent TINYINT(1) DEFAULT 0,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);
