-- ============================================
-- GO TRIP - DATABASE SCHEMA
-- Run this file to set up your MySQL database
-- ============================================

CREATE DATABASE IF NOT EXISTS gotrip_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE gotrip_db;

-- ==================== USERS TABLE ====================
CREATE TABLE IF NOT EXISTS users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  email VARCHAR(150) NOT NULL UNIQUE,
  password VARCHAR(255) NOT NULL,
  phone VARCHAR(20),
  role ENUM('user', 'admin') DEFAULT 'user',
  avatar VARCHAR(255),
  is_active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_email (email),
  INDEX idx_role (role)
);

-- ==================== TRAVEL DATA TABLE ====================
CREATE TABLE IF NOT EXISTS travel_listings (
  id INT AUTO_INCREMENT PRIMARY KEY,
  type ENUM('flight', 'bus', 'package') NOT NULL,
  title VARCHAR(200) NOT NULL,
  source VARCHAR(100) NOT NULL,
  destination VARCHAR(100) NOT NULL,
  departure_time DATETIME NOT NULL,
  arrival_time DATETIME NOT NULL,
  price DECIMAL(10,2) NOT NULL,
  available_seats INT DEFAULT 50,
  total_seats INT DEFAULT 50,
  airline_bus VARCHAR(100),
  flight_bus_number VARCHAR(50),
  class_type ENUM('economy', 'business', 'first', 'sleeper', 'ac', 'non-ac') DEFAULT 'economy',
  amenities JSON,
  image_url VARCHAR(255),
  rating DECIMAL(2,1) DEFAULT 4.0,
  is_active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_type (type),
  INDEX idx_source_dest (source, destination),
  INDEX idx_departure (departure_time)
);

-- ==================== BOOKINGS TABLE ====================
CREATE TABLE IF NOT EXISTS bookings (
  id INT AUTO_INCREMENT PRIMARY KEY,
  booking_ref VARCHAR(20) NOT NULL UNIQUE,
  user_id INT NOT NULL,
  listing_id INT NOT NULL,
  travel_type ENUM('flight', 'bus', 'package') NOT NULL,
  passenger_count INT DEFAULT 1,
  passengers JSON,
  total_amount DECIMAL(10,2) NOT NULL,
  status ENUM('pending', 'confirmed', 'cancelled', 'completed') DEFAULT 'pending',
  travel_date DATE NOT NULL,
  booking_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  notes TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (listing_id) REFERENCES travel_listings(id) ON DELETE CASCADE,
  INDEX idx_user_id (user_id),
  INDEX idx_status (status),
  INDEX idx_booking_ref (booking_ref)
);

-- ==================== PAYMENTS TABLE ====================
CREATE TABLE IF NOT EXISTS payments (
  id INT AUTO_INCREMENT PRIMARY KEY,
  booking_id INT NOT NULL,
  payment_id VARCHAR(100),
  order_id VARCHAR(100),
  amount DECIMAL(10,2) NOT NULL,
  currency VARCHAR(10) DEFAULT 'INR',
  method VARCHAR(50),
  status ENUM('pending', 'success', 'failed', 'refunded') DEFAULT 'pending',
  gateway ENUM('razorpay', 'stripe', 'mock') DEFAULT 'mock',
  gateway_response JSON,
  paid_at TIMESTAMP NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (booking_id) REFERENCES bookings(id) ON DELETE CASCADE,
  INDEX idx_booking_id (booking_id),
  INDEX idx_payment_id (payment_id),
  INDEX idx_status (status)
);

-- ==================== SAMPLE DATA ====================

-- Sample Flights
INSERT INTO travel_listings (type, title, source, destination, departure_time, arrival_time, price, available_seats, total_seats, airline_bus, flight_bus_number, class_type, amenities, image_url, rating) VALUES

-- Flights
('flight', 'Mumbai → Delhi Express', 'Mumbai', 'Delhi', '2025-07-15 06:00:00', '2025-07-15 08:15:00', 4599.00, 42, 180, 'IndiGo', '6E-275', 'economy', '["Meal", "WiFi", "USB Charging"]', 'https://images.unsplash.com/photo-1436491865332-7a61a109cc05?w=400', 4.3),
('flight', 'Delhi → Bangalore Business', 'Delhi', 'Bangalore', '2025-07-15 09:30:00', '2025-07-15 12:00:00', 8999.00, 12, 20, 'Air India', 'AI-501', 'business', '["Premium Meal", "WiFi", "Priority Boarding", "Lounge Access"]', 'https://images.unsplash.com/photo-1436491865332-7a61a109cc05?w=400', 4.7),
('flight', 'Chennai → Kolkata Flight', 'Chennai', 'Kolkata', '2025-07-16 07:45:00', '2025-07-16 10:30:00', 5299.00, 65, 180, 'SpiceJet', 'SG-123', 'economy', '["Meal", "USB Charging"]', 'https://images.unsplash.com/photo-1436491865332-7a61a109cc05?w=400', 4.1),
('flight', 'Bangalore → Hyderabad', 'Bangalore', 'Hyderabad', '2025-07-16 14:00:00', '2025-07-16 15:10:00', 3299.00, 88, 180, 'IndiGo', '6E-456', 'economy', '["Snacks", "USB Charging"]', 'https://images.unsplash.com/photo-1436491865332-7a61a109cc05?w=400', 4.2),
('flight', 'Mumbai → Goa Weekend Special', 'Mumbai', 'Goa', '2025-07-19 08:00:00', '2025-07-19 09:15:00', 3999.00, 22, 180, 'GoAir', 'G8-201', 'economy', '["Snacks", "Extra Legroom Option"]', 'https://images.unsplash.com/photo-1436491865332-7a61a109cc05?w=400', 4.4),
('flight', 'Delhi → Mumbai Premium', 'Delhi', 'Mumbai', '2025-07-20 18:00:00', '2025-07-20 20:10:00', 6799.00, 15, 20, 'Vistara', 'UK-901', 'business', '["Gourmet Meal", "WiFi", "Priority Boarding"]', 'https://images.unsplash.com/photo-1436491865332-7a61a109cc05?w=400', 4.8),

-- Buses
('bus', 'Mumbai → Pune Volvo AC', 'Mumbai', 'Pune', '2025-07-15 07:00:00', '2025-07-15 10:30:00', 450.00, 28, 45, 'RedBus VRL', 'VRL-MH-01', 'ac', '["AC", "USB Charging", "Water Bottle", "Blanket"]', 'https://images.unsplash.com/photo-1544620347-c4fd4a3d5957?w=400', 4.2),
('bus', 'Bangalore → Chennai Sleeper', 'Bangalore', 'Chennai', '2025-07-15 22:00:00', '2025-07-16 06:00:00', 799.00, 18, 36, 'SRS Travels', 'SRS-BC-12', 'sleeper', '["Sleeper Berth", "AC", "Charging Point", "Entertainment"]', 'https://images.unsplash.com/photo-1544620347-c4fd4a3d5957?w=400', 4.5),
('bus', 'Delhi → Agra Express', 'Delhi', 'Agra', '2025-07-16 06:30:00', '2025-07-16 10:00:00', 399.00, 35, 50, 'UPSRTC', 'UP-DL-05', 'ac', '["AC", "Reclining Seats"]', 'https://images.unsplash.com/photo-1544620347-c4fd4a3d5957?w=400', 3.9),
('bus', 'Hyderabad → Goa Luxury', 'Hyderabad', 'Goa', '2025-07-17 18:00:00', '2025-07-18 08:00:00', 1200.00, 12, 36, 'Orange Travels', 'OT-HG-07', 'sleeper', '["Luxury Sleeper", "AC", "WiFi", "Charging", "Blanket & Pillow"]', 'https://images.unsplash.com/photo-1544620347-c4fd4a3d5957?w=400', 4.6),
('bus', 'Chennai → Bangalore Night', 'Chennai', 'Bangalore', '2025-07-18 23:00:00', '2025-07-19 06:00:00', 650.00, 24, 45, 'KPN Travels', 'KPN-CB-03', 'sleeper', '["Sleeper", "AC", "USB Charging"]', 'https://images.unsplash.com/photo-1544620347-c4fd4a3d5957?w=400', 4.3),

-- Packages
('package', 'Goa Beach Paradise 4N/5D', 'Mumbai', 'Goa', '2025-07-20 09:00:00', '2025-07-25 18:00:00', 18999.00, 8, 20, 'GoTrip Holidays', 'PKG-GOA-01', 'economy', '["Hotel Stay", "Breakfast", "Sightseeing", "Airport Transfer", "Beach Activities"]', 'https://images.unsplash.com/photo-1512343879784-a960bf40e7f2?w=400', 4.7),
('package', 'Kerala Backwaters 5N/6D', 'Bangalore', 'Kochi', '2025-07-22 08:00:00', '2025-07-28 20:00:00', 28500.00, 6, 15, 'GoTrip Holidays', 'PKG-KER-02', 'business', '["Houseboat Stay", "All Meals", "Ayurveda Spa", "Sightseeing", "Transfers"]', 'https://images.unsplash.com/photo-1602216056096-3b40cc0c9944?w=400', 4.9),
('package', 'Rajasthan Royal Tour 7N/8D', 'Delhi', 'Jaipur', '2025-08-01 06:00:00', '2025-08-09 22:00:00', 42000.00, 4, 12, 'GoTrip Holidays', 'PKG-RAJ-03', 'first', '["5-Star Hotels", "All Meals", "Heritage Tours", "Camel Safari", "Transfers", "Guide"]', 'https://images.unsplash.com/photo-1477587458883-47145ed68e2f?w=400', 4.8),
('package', 'Shimla-Manali Hill Escape 6N/7D', 'Delhi', 'Shimla', '2025-07-25 07:00:00', '2025-08-01 19:00:00', 24999.00, 10, 20, 'GoTrip Holidays', 'PKG-HIM-04', 'economy', '["3-Star Hotels", "Breakfast & Dinner", "Sightseeing", "Snow Activities", "Transfers"]', 'https://images.unsplash.com/photo-1476514525535-07fb3b4ae5f1?w=400', 4.5);
