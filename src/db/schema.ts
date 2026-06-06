
// These is the schema used 
-- Create tables
CREATE TABLE IF NOT EXISTS transactions (
  id SERIAL PRIMARY KEY,
  transaction_id VARCHAR(50) UNIQUE,
  date DATE NOT NULL,
  merchant TEXT NOT NULL,
  category TEXT,
  amount DECIMAL(10,2) NOT NULL,
  currency VARCHAR(3) DEFAULT 'INR',
  memo TEXT,
  normalized_merchant TEXT
);

CREATE TABLE IF NOT EXISTS funds (
  id VARCHAR(50) PRIMARY KEY,
  name TEXT NOT NULL,
  category TEXT
);

CREATE TABLE IF NOT EXISTS fund_nav (
  fund_id VARCHAR(50) REFERENCES funds(id),
  date DATE NOT NULL,
  nav DECIMAL(10,4) NOT NULL,
  PRIMARY KEY (fund_id, date)
);

CREATE TABLE IF NOT EXISTS holdings (
  id SERIAL PRIMARY KEY,
  fund_id VARCHAR(50) REFERENCES funds(id),
  fund_name TEXT,
  units DECIMAL(12,4) NOT NULL,
  purchase_date DATE NOT NULL,
  purchase_nav DECIMAL(10,4) NOT NULL
);

-- Indexes
CREATE INDEX IF NOT EXISTS idx_transactions_date ON transactions(date);
CREATE INDEX IF NOT EXISTS idx_transactions_merchant ON transactions(merchant);
CREATE INDEX IF NOT EXISTS idx_transactions_category ON transactions(category);
CREATE INDEX IF NOT EXISTS idx_fund_nav_date ON fund_nav(date);