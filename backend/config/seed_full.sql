-- ============================================
-- GoTrip - FULL SEED DATASET (generated)
-- Safe to run multiple times: uses INSERT IGNORE on a generated unique key.
-- ============================================

USE gotrip_db;

-- Ensure we have a de-dup key for seed data
ALTER TABLE travel_listings
  ADD COLUMN IF NOT EXISTS seed_key VARCHAR(255) NULL,
  ADD UNIQUE KEY IF NOT EXISTS uq_seed_key (seed_key);

-- Helpful indexes (MariaDB supports IF NOT EXISTS from 10.5+; XAMPP may ignore)
-- These are optional; failures can be ignored.
-- CREATE INDEX idx_search ON travel_listings (is_active, type, source, destination, departure_time);

-- ============================================
-- City pairs and operators
-- ============================================

-- This dataset creates:
--  * Flights:   15 routes * 14 days * 5 departures = 1050 rows
--  * Buses:     12 routes * 21 days * 3 departures = 756 rows
--  * Packages:  10 routes * 8 start-days           = 80 rows
-- Total ~1886 rows

-- ============================================
-- Flights
-- ============================================
INSERT IGNORE INTO travel_listings (
  seed_key,
  type, title, source, destination,
  departure_time, arrival_time,
  price, available_seats, total_seats,
  airline_bus, flight_bus_number,
  class_type, amenities, image_url,
  rating, is_active
)
SELECT
  CONCAT('flight|', r.source, '|', r.destination, '|', DATE_FORMAT(d.departure_date, '%Y-%m-%d'), '|', LPAD(t.hr,2,'0'), ':', LPAD(t.mn,2,'0')) AS seed_key,
  'flight',
  CONCAT(r.source, ' → ', r.destination, ' ', r.carrier, ' ', DATE_FORMAT(d.departure_date, '%d %b')) AS title,
  r.source,
  r.destination,
  TIMESTAMP(d.departure_date, MAKETIME(t.hr, t.mn, 0)) AS departure_time,
  TIMESTAMP(d.departure_date, MAKETIME(t.hr + 2, (t.mn + 15) % 60, 0)) AS arrival_time,
  (3500 + (r.route_id * 45) + (d.day_offset * 25) + (t.hr * 12)) AS price,
  (20 + ((r.route_id * 7 + d.day_offset * 3 + t.hr) % 160)) AS available_seats,
  180 AS total_seats,
  r.carrier AS airline_bus,
  CONCAT(r.code, '-', LPAD(100 + r.route_id * 9 + d.day_offset * 2 + t.hr, 3, '0')) AS flight_bus_number,
  (CASE (r.route_id % 3)
    WHEN 0 THEN 'economy'
    WHEN 1 THEN 'business'
    ELSE 'first'
  END) AS class_type,
  '["Meal","WiFi","USB Charging"]' AS amenities,
  'https://images.unsplash.com/photo-1436491865332-7a61a109cc05?w=800' AS image_url,
  (3.8 + ((r.route_id + d.day_offset + t.hr) % 12) / 10) AS rating,
  1 AS is_active
FROM
  (
    SELECT 1 route_id,'Chennai' source,'Bangalore' destination,'IndiGo' carrier,'6E' code
    UNION ALL SELECT 2,'Chennai','Mumbai','Air India','AI'
    UNION ALL SELECT 3,'Chennai','Delhi','Vistara','UK'
    UNION ALL SELECT 4,'Chennai','Hyderabad','SpiceJet','SG'
    UNION ALL SELECT 5,'Chennai','Kolkata','Akasa Air','QP'
    UNION ALL SELECT 6,'Bangalore','Chennai','IndiGo','6E'
    UNION ALL SELECT 7,'Bangalore','Mumbai','Vistara','UK'
    UNION ALL SELECT 8,'Bangalore','Delhi','Air India','AI'
    UNION ALL SELECT 9,'Bangalore','Hyderabad','IndiGo','6E'
    UNION ALL SELECT 10,'Mumbai','Delhi','IndiGo','6E'
    UNION ALL SELECT 11,'Mumbai','Goa','Akasa Air','QP'
    UNION ALL SELECT 12,'Delhi','Bangalore','Vistara','UK'
    UNION ALL SELECT 13,'Delhi','Mumbai','Air India','AI'
    UNION ALL SELECT 14,'Hyderabad','Goa','SpiceJet','SG'
    UNION ALL SELECT 15,'Kolkata','Chennai','Air India','AI'
  ) r
CROSS JOIN
  (
    SELECT 0 day_offset, CURDATE() departure_date
    UNION ALL SELECT 1, DATE_ADD(CURDATE(), INTERVAL 1 DAY)
    UNION ALL SELECT 2, DATE_ADD(CURDATE(), INTERVAL 2 DAY)
    UNION ALL SELECT 3, DATE_ADD(CURDATE(), INTERVAL 3 DAY)
    UNION ALL SELECT 4, DATE_ADD(CURDATE(), INTERVAL 4 DAY)
    UNION ALL SELECT 5, DATE_ADD(CURDATE(), INTERVAL 5 DAY)
    UNION ALL SELECT 6, DATE_ADD(CURDATE(), INTERVAL 6 DAY)
    UNION ALL SELECT 7, DATE_ADD(CURDATE(), INTERVAL 7 DAY)
    UNION ALL SELECT 8, DATE_ADD(CURDATE(), INTERVAL 8 DAY)
    UNION ALL SELECT 9, DATE_ADD(CURDATE(), INTERVAL 9 DAY)
    UNION ALL SELECT 10, DATE_ADD(CURDATE(), INTERVAL 10 DAY)
    UNION ALL SELECT 11, DATE_ADD(CURDATE(), INTERVAL 11 DAY)
    UNION ALL SELECT 12, DATE_ADD(CURDATE(), INTERVAL 12 DAY)
    UNION ALL SELECT 13, DATE_ADD(CURDATE(), INTERVAL 13 DAY)
  ) d
CROSS JOIN
  (
    SELECT 6 hr, 0 mn
    UNION ALL SELECT 9, 30
    UNION ALL SELECT 12, 0
    UNION ALL SELECT 15, 30
    UNION ALL SELECT 18, 0
  ) t;

-- ============================================
-- Buses
-- ============================================
INSERT IGNORE INTO travel_listings (
  seed_key,
  type, title, source, destination,
  departure_time, arrival_time,
  price, available_seats, total_seats,
  airline_bus, flight_bus_number,
  class_type, amenities, image_url,
  rating, is_active
)
SELECT
  CONCAT('bus|', r.source, '|', r.destination, '|', DATE_FORMAT(d.departure_date, '%Y-%m-%d'), '|', LPAD(t.hr,2,'0'), ':00') AS seed_key,
  'bus',
  CONCAT(r.source, ' → ', r.destination, ' ', r.operator, ' ', DATE_FORMAT(d.departure_date, '%d %b')) AS title,
  r.source,
  r.destination,
  TIMESTAMP(d.departure_date, MAKETIME(t.hr, 0, 0)) AS departure_time,
  TIMESTAMP(DATE_ADD(d.departure_date, INTERVAL (CASE WHEN t.hr >= 20 THEN 1 ELSE 0 END) DAY), MAKETIME((t.hr + 6) % 24, 30, 0)) AS arrival_time,
  (299 + (r.route_id * 22) + (d.day_offset * 6) + (t.hr * 3)) AS price,
  (5 + ((r.route_id * 5 + d.day_offset + t.hr) % 40)) AS available_seats,
  45 AS total_seats,
  r.operator AS airline_bus,
  CONCAT('BUS-', LPAD(10 + r.route_id * 7 + d.day_offset, 3, '0')) AS flight_bus_number,
  (CASE (r.route_id % 3)
    WHEN 0 THEN 'ac'
    WHEN 1 THEN 'non-ac'
    ELSE 'sleeper'
  END) AS class_type,
  '["AC","Charging","Water Bottle"]' AS amenities,
  'https://images.unsplash.com/photo-1544620347-c4fd4a3d5957?w=800' AS image_url,
  (3.6 + ((r.route_id + d.day_offset + t.hr) % 11) / 10) AS rating,
  1 AS is_active
FROM
  (
    SELECT 1 route_id,'Chennai' source,'Bangalore' destination,'SRS Travels' operator
    UNION ALL SELECT 2,'Chennai','Coimbatore','KPN Travels'
    UNION ALL SELECT 3,'Chennai','Madurai','Parveen Travels'
    UNION ALL SELECT 4,'Bangalore','Chennai','VRL Travels'
    UNION ALL SELECT 5,'Bangalore','Hyderabad','Orange Travels'
    UNION ALL SELECT 6,'Mumbai','Pune','VRL Travels'
    UNION ALL SELECT 7,'Delhi','Agra','UPSRTC'
    UNION ALL SELECT 8,'Hyderabad','Goa','Orange Travels'
    UNION ALL SELECT 9,'Kochi','Bangalore','KSRTC'
    UNION ALL SELECT 10,'Coimbatore','Bangalore','SRS Travels'
    UNION ALL SELECT 11,'Mumbai','Goa','Neeta Travels'
    UNION ALL SELECT 12,'Bangalore','Goa','VRL Travels'
  ) r
CROSS JOIN
  (
    SELECT 0 day_offset, CURDATE() departure_date
    UNION ALL SELECT 1, DATE_ADD(CURDATE(), INTERVAL 1 DAY)
    UNION ALL SELECT 2, DATE_ADD(CURDATE(), INTERVAL 2 DAY)
    UNION ALL SELECT 3, DATE_ADD(CURDATE(), INTERVAL 3 DAY)
    UNION ALL SELECT 4, DATE_ADD(CURDATE(), INTERVAL 4 DAY)
    UNION ALL SELECT 5, DATE_ADD(CURDATE(), INTERVAL 5 DAY)
    UNION ALL SELECT 6, DATE_ADD(CURDATE(), INTERVAL 6 DAY)
    UNION ALL SELECT 7, DATE_ADD(CURDATE(), INTERVAL 7 DAY)
    UNION ALL SELECT 8, DATE_ADD(CURDATE(), INTERVAL 8 DAY)
    UNION ALL SELECT 9, DATE_ADD(CURDATE(), INTERVAL 9 DAY)
    UNION ALL SELECT 10, DATE_ADD(CURDATE(), INTERVAL 10 DAY)
    UNION ALL SELECT 11, DATE_ADD(CURDATE(), INTERVAL 11 DAY)
    UNION ALL SELECT 12, DATE_ADD(CURDATE(), INTERVAL 12 DAY)
    UNION ALL SELECT 13, DATE_ADD(CURDATE(), INTERVAL 13 DAY)
    UNION ALL SELECT 14, DATE_ADD(CURDATE(), INTERVAL 14 DAY)
    UNION ALL SELECT 15, DATE_ADD(CURDATE(), INTERVAL 15 DAY)
    UNION ALL SELECT 16, DATE_ADD(CURDATE(), INTERVAL 16 DAY)
    UNION ALL SELECT 17, DATE_ADD(CURDATE(), INTERVAL 17 DAY)
    UNION ALL SELECT 18, DATE_ADD(CURDATE(), INTERVAL 18 DAY)
    UNION ALL SELECT 19, DATE_ADD(CURDATE(), INTERVAL 19 DAY)
    UNION ALL SELECT 20, DATE_ADD(CURDATE(), INTERVAL 20 DAY)
  ) d
CROSS JOIN
  (
    SELECT 6 hr
    UNION ALL SELECT 20
    UNION ALL SELECT 22
  ) t;

-- ============================================
-- Packages
-- ============================================
INSERT IGNORE INTO travel_listings (
  seed_key,
  type, title, source, destination,
  departure_time, arrival_time,
  price, available_seats, total_seats,
  airline_bus, flight_bus_number,
  class_type, amenities, image_url,
  rating, is_active
)
SELECT
  CONCAT('package|', r.source, '|', r.destination, '|', DATE_FORMAT(d.start_date, '%Y-%m-%d'), '|', r.nights, 'N') AS seed_key,
  'package',
  CONCAT(r.destination, ' Getaway ', r.nights, 'N/', r.nights+1, 'D (From ', r.source, ')') AS title,
  r.source,
  r.destination,
  TIMESTAMP(d.start_date, MAKETIME(9, 0, 0)) AS departure_time,
  TIMESTAMP(DATE_ADD(d.start_date, INTERVAL r.nights DAY), MAKETIME(18, 0, 0)) AS arrival_time,
  (14999 + (r.route_id * 799) + (d.day_offset * 199)) AS price,
  (1 + ((r.route_id + d.day_offset) % 18)) AS available_seats,
  20 AS total_seats,
  'GoTrip Holidays' AS airline_bus,
  CONCAT('PKG-', LPAD(100 + r.route_id * 9 + d.day_offset, 3, '0')) AS flight_bus_number,
  (CASE (r.route_id % 3)
    WHEN 0 THEN 'economy'
    WHEN 1 THEN 'business'
    ELSE 'first'
  END) AS class_type,
  '["Hotel Stay","Breakfast","Sightseeing","Transfers"]' AS amenities,
  'https://images.unsplash.com/photo-1512343879784-a960bf40e7f2?w=800' AS image_url,
  (4.2 + ((r.route_id + d.day_offset) % 8) / 10) AS rating,
  1 AS is_active
FROM
  (
    SELECT 1 route_id,'Chennai' source,'Goa' destination, 4 nights
    UNION ALL SELECT 2,'Bangalore','Goa', 4
    UNION ALL SELECT 3,'Delhi','Jaipur', 6
    UNION ALL SELECT 4,'Mumbai','Goa', 4
    UNION ALL SELECT 5,'Bangalore','Kochi', 5
    UNION ALL SELECT 6,'Chennai','Kochi', 5
    UNION ALL SELECT 7,'Delhi','Manali', 6
    UNION ALL SELECT 8,'Mumbai','Udaipur', 5
    UNION ALL SELECT 9,'Kolkata','Darjeeling', 5
    UNION ALL SELECT 10,'Hyderabad','Goa', 4
  ) r
CROSS JOIN
  (
    SELECT 2 day_offset, DATE_ADD(CURDATE(), INTERVAL 2 DAY) start_date
    UNION ALL SELECT 6, DATE_ADD(CURDATE(), INTERVAL 6 DAY)
    UNION ALL SELECT 10, DATE_ADD(CURDATE(), INTERVAL 10 DAY)
    UNION ALL SELECT 14, DATE_ADD(CURDATE(), INTERVAL 14 DAY)
    UNION ALL SELECT 18, DATE_ADD(CURDATE(), INTERVAL 18 DAY)
    UNION ALL SELECT 22, DATE_ADD(CURDATE(), INTERVAL 22 DAY)
    UNION ALL SELECT 26, DATE_ADD(CURDATE(), INTERVAL 26 DAY)
    UNION ALL SELECT 30, DATE_ADD(CURDATE(), INTERVAL 30 DAY)
  ) d;

-- ============================================
-- Done
-- ============================================
SELECT type, COUNT(*) AS total FROM travel_listings GROUP BY type;
