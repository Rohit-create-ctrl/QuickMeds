USE quickmeds_db;

-- 1. Safe schema additions (do not drop or recreate existing tables)
ALTER TABLE medicines
  ADD COLUMN generic_name VARCHAR(120) DEFAULT '' AFTER name,
  ADD COLUMN brand_name VARCHAR(120) DEFAULT '' AFTER generic_name,
  ADD COLUMN dosage_form VARCHAR(60) DEFAULT 'Tablet' AFTER strength,
  ADD COLUMN packaging VARCHAR(80) DEFAULT 'Strip of 10' AFTER dosage_form,
  ADD COLUMN prescription_required TINYINT(1) NOT NULL DEFAULT 0 AFTER image_url;

ALTER TABLE stores
  ADD COLUMN opening_hours VARCHAR(100) DEFAULT '9:00 AM - 9:00 PM (Sample)' AFTER phone;

ALTER TABLE store_inventory
  ADD COLUMN expiry_date VARCHAR(20) DEFAULT '' AFTER quantity,
  ADD COLUMN last_updated VARCHAR(80) DEFAULT 'Sample Demo Data' AFTER expiry_date;

-- 2. Expand Medicines to 25 unique records across 6 categories
INSERT IGNORE INTO medicines (id, name, generic_name, brand_name, strength, dosage_form, packaging, category, unit, description, image_url, prescription_required, last_updated) VALUES
-- Pain Relief (4)
('paracetamol-500', 'Paracetamol', 'Paracetamol', 'Crocin / Calpol', '500mg', 'Tablet', 'Strip of 15', 'Pain Relief', 'strips', 'Standard 500mg paracetamol tablet strip.', 'https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?auto=format&fit=crop&w=500&q=80', 0, 'Sample Demo Data'),
('dolo-650', 'Dolo 650', 'Paracetamol', 'Dolo', '650mg', 'Tablet', 'Strip of 15', 'Pain Relief', 'strips', 'Standard 650mg paracetamol tablet strip.', 'https://images.unsplash.com/photo-1628771065518-0d82f1938462?auto=format&fit=crop&w=500&q=80', 0, 'Sample Demo Data'),
('ibuprofen-400', 'Ibuprofen', 'Ibuprofen', 'Brufen', '400mg', 'Tablet', 'Strip of 15', 'Pain Relief', 'strips', 'Standard 400mg ibuprofen tablet strip.', 'https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?auto=format&fit=crop&w=500&q=80', 0, 'Sample Demo Data'),
('diclofenac-gel', 'Diclofenac Gel', 'Diclofenac Diethylamine', 'Volini / Voveran', '1.16% w/w', 'Gel', '30g Tube', 'Pain Relief', 'tubes', 'Topical diclofenac gel tube.', 'https://images.unsplash.com/photo-1587854692152-cbe660dbde88?auto=format&fit=crop&w=500&q=80', 0, 'Sample Demo Data'),

-- Cold and Cough (4)
('cetirizine-10', 'Cetirizine', 'Cetirizine Hydrochloride', 'Cetzine / Okacet', '10mg', 'Tablet', 'Strip of 10', 'Cold and Cough', 'strips', 'Standard 10mg cetirizine tablet strip.', 'https://images.unsplash.com/photo-1471864190281-a93a3070b6de?auto=format&fit=crop&w=500&q=80', 0, 'Sample Demo Data'),
('levocetirizine-5', 'Levocetirizine', 'Levocetirizine', 'Xyzal / Levocet', '5mg', 'Tablet', 'Strip of 10', 'Cold and Cough', 'strips', 'Standard 5mg levocetirizine tablet strip.', 'https://images.unsplash.com/photo-1471864190281-a93a3070b6de?auto=format&fit=crop&w=500&q=80', 0, 'Sample Demo Data'),
('azithromycin-500', 'Azithromycin', 'Azithromycin', 'Azithral / Azee', '500mg', 'Tablet', 'Strip of 5', 'Cold and Cough', 'strips', 'Prescription 500mg azithromycin tablet strip.', 'https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?auto=format&fit=crop&w=500&q=80', 1, 'Sample Demo Data'),
('cough-syrup-100', 'Ambroxol Syrup', 'Ambroxol + Guaifenesin', 'Ascoril / Ambrodil', '100ml', 'Syrup', '100ml Bottle', 'Cold and Cough', 'bottles', 'Standard 100ml cough syrup bottle.', 'https://images.unsplash.com/photo-1576091160550-2173dba999ef?auto=format&fit=crop&w=500&q=80', 0, 'Sample Demo Data'),

-- Stomach Care (4)
('pantoprazole-40', 'Pantoprazole', 'Pantoprazole Sodium', 'Pan 40 / Pantocid', '40mg', 'Tablet', 'Strip of 15', 'Stomach Care', 'strips', 'Standard 40mg pantoprazole tablet strip.', 'https://images.unsplash.com/photo-1587854692152-cbe660dbde88?auto=format&fit=crop&w=500&q=80', 0, 'Sample Demo Data'),
('omeprazole-20', 'Omeprazole', 'Omeprazole', 'Omez', '20mg', 'Capsule', 'Strip of 15', 'Stomach Care', 'strips', 'Standard 20mg omeprazole capsule strip.', 'https://images.unsplash.com/photo-1587854692152-cbe660dbde88?auto=format&fit=crop&w=500&q=80', 0, 'Sample Demo Data'),
('ors-sachets', 'ORS Sachets', 'Oral Rehydration Salts', 'Electral', '21.8g Sachet', 'Powder', 'Single Sachet', 'Stomach Care', 'sachets', 'Oral rehydration salt sachet.', 'https://images.unsplash.com/photo-1576091160550-2173dba999ef?auto=format&fit=crop&w=500&q=80', 0, 'Sample Demo Data'),
('domperidone-10', 'Domperidone', 'Domperidone', 'Domstal', '10mg', 'Tablet', 'Strip of 10', 'Stomach Care', 'strips', 'Prescription 10mg domperidone tablet strip.', 'https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?auto=format&fit=crop&w=500&q=80', 1, 'Sample Demo Data'),

-- Vitamins and Supplements (4)
('vitamin-c-500', 'Vitamin C', 'Ascorbic Acid', 'Limcee', '500mg', 'Chewable Tablet', 'Strip of 15', 'Vitamins and Supplements', 'strips', 'Standard 500mg vitamin C chewable strip.', 'https://images.unsplash.com/photo-1471864190281-a93a3070b6de?auto=format&fit=crop&w=500&q=80', 0, 'Sample Demo Data'),
('vitamin-d3-60k', 'Vitamin D3', 'Cholecalciferol', 'Uprise-D3 / Calcirol', '60000 IU', 'Capsule', 'Strip of 4', 'Vitamins and Supplements', 'strips', 'Standard 60000 IU vitamin D3 capsule strip.', 'https://images.unsplash.com/photo-1587854692152-cbe660dbde88?auto=format&fit=crop&w=500&q=80', 0, 'Sample Demo Data'),
('b-complex-cap', 'B-Complex', 'Vitamin B-Complex + Zinc', 'Becosules', 'Standard', 'Capsule', 'Strip of 20', 'Vitamins and Supplements', 'strips', 'Standard B-complex capsule strip.', 'https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?auto=format&fit=crop&w=500&q=80', 0, 'Sample Demo Data'),
('calcium-500', 'Calcium + D3', 'Calcium Carbonate + Vitamin D3', 'Shelcal 500', '500mg', 'Tablet', 'Strip of 15', 'Vitamins and Supplements', 'strips', 'Standard 500mg calcium tablet strip.', 'https://images.unsplash.com/photo-1628771065518-0d82f1938462?auto=format&fit=crop&w=500&q=80', 0, 'Sample Demo Data'),

-- First Aid (4)
('povidone-iodine', 'Povidone Iodine', 'Povidone-Iodine', 'Betadine', '5% w/v', 'Solution', '100ml Bottle', 'First Aid', 'bottles', 'Standard 100ml antiseptic solution bottle.', 'https://images.unsplash.com/photo-1576091160550-2173dba999ef?auto=format&fit=crop&w=500&q=80', 0, 'Sample Demo Data'),
('adhesive-bandage', 'Adhesive Bandage', 'Sterile Dressing', 'Band-Aid', 'Standard', 'Strip', 'Box of 20', 'First Aid', 'boxes', 'Standard adhesive bandage box.', 'https://images.unsplash.com/photo-1576091160550-2173dba999ef?auto=format&fit=crop&w=500&q=80', 0, 'Sample Demo Data'),
('cotton-roll-50', 'Absorbent Cotton', 'Sterile Cotton', 'Generic', '50g', 'Roll', '50g Pack', 'First Aid', 'packs', 'Standard 50g absorbent cotton roll.', 'https://images.unsplash.com/photo-1576091160550-2173dba999ef?auto=format&fit=crop&w=500&q=80', 0, 'Sample Demo Data'),
('antiseptic-cream', 'Antiseptic Cream', 'Cetrimide + Chlorhexidine', 'Soframycin / Savlon', '30g', 'Cream', '30g Tube', 'First Aid', 'tubes', 'Standard 30g antiseptic cream tube.', 'https://images.unsplash.com/photo-1587854692152-cbe660dbde88?auto=format&fit=crop&w=500&q=80', 0, 'Sample Demo Data'),

-- General Healthcare (5)
('amoxicillin-500', 'Amoxicillin', 'Amoxicillin Trihydrate', 'Mox 500', '500mg', 'Capsule', 'Strip of 10', 'General Healthcare', 'strips', 'Prescription 500mg amoxicillin capsule strip.', 'https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?auto=format&fit=crop&w=500&q=80', 1, 'Sample Demo Data'),
('metformin-500', 'Metformin', 'Metformin Hydrochloride', 'Glycomet 500', '500mg', 'Tablet', 'Strip of 20', 'General Healthcare', 'strips', 'Prescription 500mg metformin tablet strip.', 'https://images.unsplash.com/photo-1471864190281-a93a3070b6de?auto=format&fit=crop&w=500&q=80', 1, 'Sample Demo Data'),
('atorvastatin-10', 'Atorvastatin', 'Atorvastatin', 'Atorva 10', '10mg', 'Tablet', 'Strip of 15', 'General Healthcare', 'strips', 'Prescription 10mg atorvastatin tablet strip.', 'https://images.unsplash.com/photo-1628771065518-0d82f1938462?auto=format&fit=crop&w=500&q=80', 1, 'Sample Demo Data'),
('amlodipine-5', 'Amlodipine', 'Amlodipine Besilate', 'Amlong 5', '5mg', 'Tablet', 'Strip of 15', 'General Healthcare', 'strips', 'Prescription 5mg amlodipine tablet strip.', 'https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?auto=format&fit=crop&w=500&q=80', 1, 'Sample Demo Data'),
('digital-thermometer', 'Digital Thermometer', 'Medical Device', 'Dr. Trust / Omron', 'Standard', 'Device', '1 Unit', 'General Healthcare', 'units', 'Standard digital clinical thermometer.', 'https://images.unsplash.com/photo-1576091160550-2173dba999ef?auto=format&fit=crop&w=500&q=80', 0, 'Sample Demo Data');

-- 3. Expand Medical Stores to 22 records in Nanded (Sample Demonstration Data)
INSERT IGNORE INTO stores (id, name, location, address, phone, opening_hours, image_url, description) VALUES
('nanded-care', 'Nanded Care Pharmacy', 'Taroda Naka', 'Taroda Naka, Nanded, Maharashtra (Sample)', '', '8:30 AM - 10:00 PM (Sample)', 'https://images.unsplash.com/photo-1586015555751-63bb77f4322a?auto=format&fit=crop&w=700&q=80', 'Sample medical store listing in Taroda Naka, Nanded.'),
('shree-ganesh', 'Shree Ganesh Medicals', 'Workshop Corner', 'Workshop Corner, Nanded, Maharashtra (Sample)', '', '9:00 AM - 10:00 PM (Sample)', 'https://images.unsplash.com/photo-1579154204601-01588f351e67?auto=format&fit=crop&w=700&q=80', 'Sample medical store listing at Workshop Corner, Nanded.'),
('sanjivani-med', 'Sanjivani Medical Store', 'Gokul Nagar', 'Gokul Nagar, Nanded, Maharashtra (Sample)', '', '8:00 AM - 9:30 PM (Sample)', 'https://images.unsplash.com/photo-1631549916768-4119b2e5f926?auto=format&fit=crop&w=700&q=80', 'Sample medical store listing in Gokul Nagar, Nanded.'),
('city-pharma', 'City Pharma', 'Station Road', 'Station Road, Nanded, Maharashtra (Sample)', '', '8:00 AM - 11:00 PM (Sample)', 'https://images.unsplash.com/photo-1587854692152-cbe660dbde88?auto=format&fit=crop&w=700&q=80', 'Sample medical store listing on Station Road, Nanded.'),
('om-medicals', 'Om Medical & General', 'Anand Nagar', 'Anand Nagar, Nanded, Maharashtra (Sample)', '', '9:00 AM - 9:30 PM (Sample)', 'https://images.unsplash.com/photo-1586015555751-63bb77f4322a?auto=format&fit=crop&w=700&q=80', 'Sample medical store listing in Anand Nagar, Nanded.'),
('sai-krupalu', 'Sai Krupalu Medicals', 'Waghala', 'Waghala, Nanded, Maharashtra (Sample)', '', '8:30 AM - 9:30 PM (Sample)', 'https://images.unsplash.com/photo-1579154204601-01588f351e67?auto=format&fit=crop&w=700&q=80', 'Sample medical store listing in Waghala, Nanded.'),
('guru-nanak', 'Guru Nanak Medical Store', 'Guru Govind Singh Ji Road', 'Guru Govind Singh Ji Road, Nanded, Maharashtra (Sample)', '', '8:00 AM - 10:30 PM (Sample)', 'https://images.unsplash.com/photo-1631549916768-4119b2e5f926?auto=format&fit=crop&w=700&q=80', 'Sample medical store listing on Guru Govind Singh Ji Road, Nanded.'),
('ashirwad-med', 'Ashirwad Medicals', 'Bhagya Nagar', 'Bhagya Nagar, Nanded, Maharashtra (Sample)', '', '9:00 AM - 10:00 PM (Sample)', 'https://images.unsplash.com/photo-1587854692152-cbe660dbde88?auto=format&fit=crop&w=700&q=80', 'Sample medical store listing in Bhagya Nagar, Nanded.'),
('noble-chemist', 'Noble Chemist', 'ITI Corner', 'ITI Corner, Nanded, Maharashtra (Sample)', '', '8:30 AM - 10:00 PM (Sample)', 'https://images.unsplash.com/photo-1586015555751-63bb77f4322a?auto=format&fit=crop&w=700&q=80', 'Sample medical store listing at ITI Corner, Nanded.'),
('wellness-point', 'Wellness Point Pharmacy', 'Kabra Nagar', 'Kabra Nagar, Nanded, Maharashtra (Sample)', '', '9:00 AM - 9:30 PM (Sample)', 'https://images.unsplash.com/photo-1579154204601-01588f351e67?auto=format&fit=crop&w=700&q=80', 'Sample medical store listing in Kabra Nagar, Nanded.'),
('janata-medical', 'Janata Medical Store', 'Degloor Naka', 'Degloor Naka, Nanded, Maharashtra (Sample)', '', '8:00 AM - 10:00 PM (Sample)', 'https://images.unsplash.com/photo-1631549916768-4119b2e5f926?auto=format&fit=crop&w=700&q=80', 'Sample medical store listing at Degloor Naka, Nanded.'),
('swastik-pharma', 'Swastik Pharma', 'Kautha', 'Kautha, Nanded, Maharashtra (Sample)', '', '8:30 AM - 9:30 PM (Sample)', 'https://images.unsplash.com/photo-1587854692152-cbe660dbde88?auto=format&fit=crop&w=700&q=80', 'Sample medical store listing in Kautha, Nanded.'),
('metro-medicals', 'Metro Medicals', 'VIP Road', 'VIP Road, Nanded, Maharashtra (Sample)', '', '9:00 AM - 10:30 PM (Sample)', 'https://images.unsplash.com/photo-1586015555751-63bb77f4322a?auto=format&fit=crop&w=700&q=80', 'Sample medical store listing on VIP Road, Nanded.'),
('prabhat-chemist', 'Prabhat Chemist', 'Mondha', 'Mondha, Nanded, Maharashtra (Sample)', '', '8:30 AM - 9:30 PM (Sample)', 'https://images.unsplash.com/photo-1579154204601-01588f351e67?auto=format&fit=crop&w=700&q=80', 'Sample medical store listing in Mondha, Nanded.'),
('aarogya-med', 'Aarogya Medicals', 'Kailas Nagar', 'Kailas Nagar, Nanded, Maharashtra (Sample)', '', '8:00 AM - 10:00 PM (Sample)', 'https://images.unsplash.com/photo-1631549916768-4119b2e5f926?auto=format&fit=crop&w=700&q=80', 'Sample medical store listing in Kailas Nagar, Nanded.'),
('saraswati-med', 'Saraswati Medical Store', 'Vishnupuri', 'Vishnupuri, Nanded, Maharashtra (Sample)', '', '9:00 AM - 9:00 PM (Sample)', 'https://images.unsplash.com/photo-1587854692152-cbe660dbde88?auto=format&fit=crop&w=700&q=80', 'Sample medical store listing in Vishnupuri, Nanded.');

-- 4. Varied Store-wise Inventory (in-stock >10, low-stock 1-10, out-of-stock 0)
INSERT IGNORE INTO store_inventory (store_id, medicine_id, quantity, expiry_date, last_updated) VALUES
('nanded-care', 'paracetamol-500', 42, '06/2027', 'Sample Demo Data'),
('nanded-care', 'ibuprofen-400', 18, '04/2027', 'Sample Demo Data'),
('nanded-care', 'cough-syrup-100', 7, '11/2026', 'Sample Demo Data'),
('nanded-care', 'vitamin-c-500', 30, '08/2027', 'Sample Demo Data'),
('nanded-care', 'povidone-iodine', 0, '-', 'Sample Demo Data'),

('shree-ganesh', 'dolo-650', 25, '05/2027', 'Sample Demo Data'),
('shree-ganesh', 'diclofenac-gel', 9, '03/2027', 'Sample Demo Data'),
('shree-ganesh', 'omeprazole-20', 22, '07/2027', 'Sample Demo Data'),
('shree-ganesh', 'adhesive-bandage', 40, '12/2027', 'Sample Demo Data'),

('sanjivani-med', 'levocetirizine-5', 16, '09/2027', 'Sample Demo Data'),
('sanjivani-med', 'b-complex-cap', 28, '10/2027', 'Sample Demo Data'),
('sanjivani-med', 'amoxicillin-500', 5, '01/2027', 'Sample Demo Data'),
('sanjivani-med', 'metformin-500', 0, '-', 'Sample Demo Data'),

('city-pharma', 'paracetamol-500', 60, '08/2027', 'Sample Demo Data'),
('city-pharma', 'azithromycin-500', 14, '02/2027', 'Sample Demo Data'),
('city-pharma', 'vitamin-d3-60k', 8, '06/2027', 'Sample Demo Data'),
('city-pharma', 'digital-thermometer', 12, '-', 'Sample Demo Data'),

('om-medicals', 'cetirizine-10', 20, '09/2027', 'Sample Demo Data'),
('om-medicals', 'domperidone-10', 6, '04/2027', 'Sample Demo Data'),
('om-medicals', 'calcium-500', 19, '11/2027', 'Sample Demo Data'),

('sai-krupalu', 'ors-sachets', 35, '08/2027', 'Sample Demo Data'),
('sai-krupalu', 'cotton-roll-50', 15, '-', 'Sample Demo Data'),
('sai-krupalu', 'antiseptic-cream', 4, '05/2027', 'Sample Demo Data'),

('guru-nanak', 'atorvastatin-10', 24, '07/2027', 'Sample Demo Data'),
('guru-nanak', 'amlodipine-5', 18, '09/2027', 'Sample Demo Data'),
('guru-nanak', 'pantoprazole-40', 0, '-', 'Sample Demo Data'),

('ashirwad-med', 'ibuprofen-400', 12, '06/2027', 'Sample Demo Data'),
('ashirwad-med', 'cough-syrup-100', 15, '03/2027', 'Sample Demo Data'),
('ashirwad-med', 'vitamin-c-500', 9, '10/2027', 'Sample Demo Data'),

('noble-chemist', 'metformin-500', 30, '12/2027', 'Sample Demo Data'),
('noble-chemist', 'amoxicillin-500', 14, '04/2027', 'Sample Demo Data'),
('noble-chemist', 'povidone-iodine', 11, '08/2027', 'Sample Demo Data'),

('wellness-point', 'vitamin-d3-60k', 22, '09/2027', 'Sample Demo Data'),
('wellness-point', 'b-complex-cap', 6, '05/2027', 'Sample Demo Data'),
('wellness-point', 'digital-thermometer', 0, '-', 'Sample Demo Data'),

('janata-medical', 'dolo-650', 32, '07/2027', 'Sample Demo Data'),
('janata-medical', 'omeprazole-20', 10, '02/2027', 'Sample Demo Data'),
('janata-medical', 'adhesive-bandage', 25, '11/2027', 'Sample Demo Data'),

('swastik-pharma', 'levocetirizine-5', 20, '06/2027', 'Sample Demo Data'),
('swastik-pharma', 'diclofenac-gel', 14, '08/2027', 'Sample Demo Data'),
('swastik-pharma', 'cotton-roll-50', 8, '-', 'Sample Demo Data'),

('metro-medicals', 'atorvastatin-10', 16, '10/2027', 'Sample Demo Data'),
('metro-medicals', 'calcium-500', 24, '09/2027', 'Sample Demo Data'),
('metro-medicals', 'antiseptic-cream', 12, '04/2027', 'Sample Demo Data'),

('prabhat-chemist', 'amlodipine-5', 9, '05/2027', 'Sample Demo Data'),
('prabhat-chemist', 'domperidone-10', 15, '07/2027', 'Sample Demo Data'),

('aarogya-med', 'paracetamol-500', 28, '09/2027', 'Sample Demo Data'),
('aarogya-med', 'ors-sachets', 45, '10/2027', 'Sample Demo Data'),

('saraswati-med', 'cetirizine-10', 14, '08/2027', 'Sample Demo Data'),
('saraswati-med', 'vitamin-c-500', 20, '12/2027', 'Sample Demo Data');
