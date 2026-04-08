DROP DATABASE IF EXISTS blood_donor_registry;

CREATE DATABASE blood_donor_registry;
USE blood_donor_registry;

CREATE TABLE users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  full_name VARCHAR(100) NOT NULL,
  email VARCHAR(100) NOT NULL UNIQUE,
  password VARCHAR(255) NOT NULL,
  phone VARCHAR(15),
  blood_group ENUM('A+','A-','B+','B-','AB+','AB-','O+','O-') NOT NULL,
  age INT CHECK (age >= 18 AND age <= 65),
  gender ENUM('Male','Female','Other'),
  address TEXT,
  role ENUM('user','admin') NOT NULL DEFAULT 'user',
  is_donor BOOLEAN NOT NULL DEFAULT FALSE,
  status ENUM('pending','approved','revoked') NOT NULL DEFAULT 'pending',
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_users_email (email),
  INDEX idx_users_blood_group (blood_group),
  INDEX idx_users_role (role),
  INDEX idx_users_status (status)
);

CREATE TABLE donors (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL UNIQUE,
  blood_group ENUM('A+','A-','B+','B-','AB+','AB-','O+','O-') NOT NULL,
  last_donation_date DATE,
  is_available BOOLEAN NOT NULL DEFAULT TRUE,
  medical_conditions TEXT,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_donors_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  INDEX idx_donors_blood_group (blood_group),
  INDEX idx_donors_available (is_available)
);

CREATE TABLE blood_requests (
  id INT AUTO_INCREMENT PRIMARY KEY,
  requester_id INT NOT NULL,
  blood_group ENUM('A+','A-','B+','B-','AB+','AB-','O+','O-') NOT NULL,
  units_needed INT NOT NULL DEFAULT 1 CHECK (units_needed >= 1),
  hospital_name VARCHAR(150) NOT NULL,
  location TEXT NOT NULL,
  urgency ENUM('normal','urgent','emergency') NOT NULL DEFAULT 'normal',
  status ENUM('pending','fulfilled','cancelled') NOT NULL DEFAULT 'pending',
  notes TEXT,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_requests_user FOREIGN KEY (requester_id) REFERENCES users(id) ON DELETE CASCADE,
  INDEX idx_requests_requester (requester_id),
  INDEX idx_requests_blood_group (blood_group),
  INDEX idx_requests_status (status),
  INDEX idx_requests_urgency (urgency)
);

CREATE TABLE notifications (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  message TEXT NOT NULL,
  is_read BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_notifications_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  INDEX idx_notifications_user (user_id),
  INDEX idx_notifications_read (is_read)
);

CREATE TABLE donation_history (
  id INT AUTO_INCREMENT PRIMARY KEY,
  donor_id INT NOT NULL,
  request_id INT NULL,
  donation_date DATE NOT NULL,
  units_donated INT NOT NULL DEFAULT 1 CHECK (units_donated >= 1),
  notes TEXT,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_history_donor FOREIGN KEY (donor_id) REFERENCES donors(id) ON DELETE CASCADE,
  CONSTRAINT fk_history_request FOREIGN KEY (request_id) REFERENCES blood_requests(id) ON DELETE SET NULL,
  INDEX idx_history_donor (donor_id),
  INDEX idx_history_request (request_id),
  INDEX idx_history_date (donation_date)
);
INSERT INTO users (
  full_name, email, password, phone,
  blood_group, age, gender, role, status, is_donor
) VALUES (
  'Admin',
  'admin@gmail.com',
  '$2b$10$twR57EaQd/BnHsrYjjxTEeW..L8626xHeFzoASE2doWf3NvU2Nx1C',
  '9999999999',
  'O+',
  30,
  'Male',
  'admin',
  'approved',
  FALSE
);
