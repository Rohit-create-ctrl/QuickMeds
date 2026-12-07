CREATE DATABASE IF NOT EXISTS quickmeds_db;
USE quickmeds_db;

CREATE TABLE IF NOT EXISTS users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  full_name VARCHAR(120) NOT NULL,
  email VARCHAR(150) NOT NULL UNIQUE,
  mobile VARCHAR(20) DEFAULT '',
  password_hash VARCHAR(255) NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS sessions (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  token_hash VARCHAR(64) NOT NULL UNIQUE,
  expires_at DATETIME NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS medicines (
  id VARCHAR(64) PRIMARY KEY,
  name VARCHAR(120) NOT NULL,
  strength VARCHAR(60) NOT NULL,
  category VARCHAR(80) NOT NULL,
  unit VARCHAR(40) NOT NULL,
  description TEXT,
  image_url VARCHAR(500),
  last_updated VARCHAR(80) DEFAULT 'Sample Demo Data'
);

CREATE TABLE IF NOT EXISTS stores (
  id VARCHAR(64) PRIMARY KEY,
  name VARCHAR(150) NOT NULL,
  location VARCHAR(100) NOT NULL,
  address VARCHAR(255) NOT NULL,
  phone VARCHAR(30) DEFAULT '',
  image_url VARCHAR(500),
  description TEXT
);

CREATE TABLE IF NOT EXISTS store_inventory (
  id INT AUTO_INCREMENT PRIMARY KEY,
  store_id VARCHAR(64) NOT NULL,
  medicine_id VARCHAR(64) NOT NULL,
  quantity INT NOT NULL DEFAULT 0,
  UNIQUE KEY unique_store_medicine (store_id, medicine_id),
  FOREIGN KEY (store_id) REFERENCES stores(id) ON DELETE CASCADE,
  FOREIGN KEY (medicine_id) REFERENCES medicines(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS favourites (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  medicine_id VARCHAR(64) NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  UNIQUE KEY unique_user_fav (user_id, medicine_id),
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (medicine_id) REFERENCES medicines(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS recent_searches (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  search_term VARCHAR(150) NOT NULL,
  searched_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS contact_messages (
  id INT AUTO_INCREMENT PRIMARY KEY,
  full_name VARCHAR(120) NOT NULL,
  email VARCHAR(150) NOT NULL,
  subject VARCHAR(200) NOT NULL,
  message TEXT NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Sample Stores (matching frontend js/medicine-data.js)
INSERT IGNORE INTO stores (id, name, location, address, phone, image_url, description) VALUES
('medicare', 'MediCare Medical Store', 'Nanded Main Road', 'Nanded Main Road, Nanded, Maharashtra', '', 'https://images.unsplash.com/photo-1586015555751-63bb77f4322a?auto=format&fit=crop&w=700&q=80', 'Sample medical store listing on Nanded Main Road.'),
('apollo', 'Apollo Medicals', 'Shivaji Nagar', 'Shivaji Nagar, Nanded, Maharashtra', '', 'https://images.unsplash.com/photo-1579154204601-01588f351e67?auto=format&fit=crop&w=700&q=80', 'Sample medical store listing in Shivaji Nagar, Nanded.'),
('lifeline', 'LifeLine Medical Store', 'CIDCO', 'CIDCO, Nanded, Maharashtra', '', 'https://images.unsplash.com/photo-1631549916768-4119b2e5f926?auto=format&fit=crop&w=700&q=80', 'Sample medical store listing in CIDCO, Nanded.'),
('healthplus', 'HealthPlus Medicals', 'Vazirabad', 'Vazirabad, Nanded, Maharashtra', '', 'https://images.unsplash.com/photo-1587854692152-cbe660dbde88?auto=format&fit=crop&w=700&q=80', 'Sample medical store listing in Vazirabad, Nanded.'),
('dolly', 'Dolly Medical Store', 'MG Road', 'MG Road, Near Bus Stand, Nanded', '+91 98230 11223', 'https://media.istockphoto.com/id/1135284188/photo/if-you-need-its-here.jpg?s=612x612&w=0&k=20&c=2yfZHUqTEGW4-5r4Sc4pzWKx0DtubpdbTkX3h_w1AJg=', 'Sample medical store listing near Bus Stand on MG Road, Nanded.'),
('maharaja', 'Maharaja Medical Store', 'Vazirabad', 'Vazirabad Main Road, Nanded', '+91 98230 44556', 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQ8GvWonmm4E7QM9pUggB1F6iLh9FwIFo8tot7yoDiTHQ&s=10', 'Sample medical store listing on Vazirabad Main Road, Nanded.');

-- Sample Medicines (matching frontend js/medicine-data.js)
INSERT IGNORE INTO medicines (id, name, strength, category, unit, description, image_url, last_updated) VALUES
('paracetamol-500', 'Paracetamol', '500mg', 'Pain Relief', 'strips', 'Standard 500mg tablet strip commonly stocked at local pharmacies.', 'https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?auto=format&fit=crop&w=500&q=80', 'Sample Demo Data'),
('cetirizine-10', 'Cetirizine', '10mg', 'Allergy', 'strips', 'Standard 10mg tablet strip listed across Nanded medical stores.', 'https://images.unsplash.com/photo-1471864190281-a93a3070b6de?auto=format&fit=crop&w=500&q=80', 'Sample Demo Data'),
('pantoprazole-40', 'Pantoprazole', '40mg', 'Digestive Health', 'strips', 'Standard 40mg tablet strip for digestive care.', 'https://images.unsplash.com/photo-1587854692152-cbe660dbde88?auto=format&fit=crop&w=500&q=80', 'Sample Demo Data'),
('azithromycin-500', 'Azithromycin', '500mg', 'Antibiotics', 'strips', 'Prescription 500mg tablet strip.', 'https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?auto=format&fit=crop&w=500&q=80', 'Sample Demo Data'),
('ors-sachets', 'ORS Sachets', '21.8g Sachet', 'ORS and Hydration', 'sachets', 'Oral rehydration salt sachets.', 'https://images.unsplash.com/photo-1576091160550-2173dba999ef?auto=format&fit=crop&w=500&q=80', 'Sample Demo Data'),
('dolo-650', 'Dolo 650', '650mg', 'General Healthcare', 'strips', 'Standard 650mg tablet strip.', 'https://images.unsplash.com/photo-1628771065518-0d82f1938462?auto=format&fit=crop&w=500&q=80', 'Sample Demo Data');

-- Sample Store Inventory
INSERT IGNORE INTO store_inventory (store_id, medicine_id, quantity) VALUES
('medicare', 'paracetamol-500', 48),
('apollo', 'paracetamol-500', 20),
('lifeline', 'paracetamol-500', 8),
('healthplus', 'paracetamol-500', 35),
('dolly', 'paracetamol-500', 50),
('medicare', 'cetirizine-10', 25),
('apollo', 'cetirizine-10', 0),
('lifeline', 'cetirizine-10', 30),
('healthplus', 'cetirizine-10', 12),
('maharaja', 'cetirizine-10', 18),
('medicare', 'pantoprazole-40', 18),
('apollo', 'pantoprazole-40', 32),
('lifeline', 'pantoprazole-40', 0),
('healthplus', 'pantoprazole-40', 20),
('medicare', 'azithromycin-500', 6),
('apollo', 'azithromycin-500', 15),
('lifeline', 'azithromycin-500', 4),
('healthplus', 'azithromycin-500', 0),
('maharaja', 'azithromycin-500', 0),
('medicare', 'ors-sachets', 0),
('apollo', 'ors-sachets', 18),
('lifeline', 'ors-sachets', 25),
('healthplus', 'ors-sachets', 5),
('dolly', 'ors-sachets', 60),
('maharaja', 'dolo-650', 40);
