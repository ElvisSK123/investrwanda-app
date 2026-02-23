-- InvestRwanda Database Schema
-- Run this file to create all necessary tables

-- Drop existing tables if they exist (for development)
DROP TABLE IF EXISTS listing_documents CASCADE;
DROP TABLE IF EXISTS listing_images CASCADE;
DROP TABLE IF EXISTS listings CASCADE;

-- Listings table
CREATE TABLE listings (
  id SERIAL PRIMARY KEY,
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
  founder_id INTEGER,
  risk_level VARCHAR(50),
  city_area VARCHAR(255),
  founder_name VARCHAR(255),
  founder_email VARCHAR(255),
  founder_phone VARCHAR(50),
  founder_bio TEXT,
  pitch_video_url VARCHAR(500),
  cover_image_url VARCHAR(500),
  business_plan_url VARCHAR(500), -- New column
  funding_needed VARCHAR(100),
  expected_roi VARCHAR(50),
  bank_statements_url VARCHAR(500),
  financial_statements_url VARCHAR(500),
  financial_statements_url VARCHAR(500),
  problem_solution TEXT,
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
  views INTEGER DEFAULT 0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Listing team members table
CREATE TABLE listing_team_members (
  id SERIAL PRIMARY KEY,
  listing_id INTEGER REFERENCES listings(id) ON DELETE CASCADE,
  name VARCHAR(255) NOT NULL,
  role VARCHAR(100),
  experience TEXT,
  image_url VARCHAR(500),
  skills VARCHAR(500), -- Comma separated
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Listing images table
CREATE TABLE listing_images (
  id SERIAL PRIMARY KEY,
  listing_id INTEGER REFERENCES listings(id) ON DELETE CASCADE,
  image_url VARCHAR(500) NOT NULL,
  is_primary BOOLEAN DEFAULT false,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Listing documents table
CREATE TABLE listing_documents (
  id SERIAL PRIMARY KEY,
  listing_id INTEGER REFERENCES listings(id) ON DELETE CASCADE,
  document_type VARCHAR(100),
  document_url VARCHAR(500) NOT NULL,
  file_name VARCHAR(255),
  file_size INTEGER,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Create indexes for better query performance
CREATE INDEX idx_listings_status ON listings(status);
CREATE INDEX idx_listings_category ON listings(category);
CREATE INDEX idx_listings_investment_type ON listings(investment_type);
CREATE INDEX idx_listings_founder_id ON listings(founder_id);
CREATE INDEX idx_listing_images_listing_id ON listing_images(listing_id);
CREATE INDEX idx_listing_documents_listing_id ON listing_documents(listing_id);

-- Insert some sample data for testing
INSERT INTO listings (
  title, category, investment_type, description, pitch_description,
  province, district, sector, asking_price, roi, annual_revenue,
  status, year_established, employees
) VALUES 
(
  'Kigali Tech Hub',
  'Technology',
  'Equity',
  'Modern co-working space and innovation center in the heart of Kigali',
  'We are building Rwanda''s premier technology hub to foster innovation and entrepreneurship',
  'Kigali City',
  'Gasabo',
  'Kimironko',
  '$500,000',
  '18%',
  '$120,000',
  'Published',
  '2020',
  '15'
),
(
  'Agri-Processing Plant',
  'Agriculture',
  'Debt',
  'State-of-the-art facility for processing local agricultural products',
  'Transforming Rwanda''s agricultural sector through modern processing technology',
  'Eastern Province',
  'Rwamagana',
  'Muhazi',
  '$1,200,000',
  '22%',
  '$450,000',
  'Published',
  '2019',
  '45'
);
