-- Hotel Customer Service Database Schema
-- SQLite Database Schema

-- Enable foreign keys
PRAGMA foreign_keys = ON;

-- ============================================
-- HOTEL INFORMATION
-- ============================================

CREATE TABLE IF NOT EXISTS hotel (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    address TEXT,
    phone TEXT,
    email TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ============================================
-- ROOMS TABLE
-- ============================================

CREATE TABLE IF NOT EXISTS rooms (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    room_number TEXT UNIQUE NOT NULL,
    type TEXT CHECK(type IN ('Standard', 'Deluxe', 'Suite', 'Presidential Suite')),
    floor INTEGER,
    capacity INTEGER DEFAULT 2,
    status TEXT DEFAULT 'available' CHECK(status IN ('available', 'occupied', 'maintenance', 'reserved')),
    guest_name TEXT,
    check_in_date DATE,
    check_out_date DATE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_rooms_status ON rooms(status);
CREATE INDEX IF NOT EXISTS idx_rooms_number ON rooms(room_number);

-- ============================================
-- STAFF TABLE
-- ============================================

CREATE TABLE IF NOT EXISTS staff (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    role TEXT NOT NULL,
    department TEXT,
    extension TEXT,
    email TEXT,
    is_active BOOLEAN DEFAULT 1,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_staff_department ON staff(department);

-- ============================================
-- MENU CATEGORIES TABLE
-- ============================================

CREATE TABLE IF NOT EXISTS menu_categories (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    slug TEXT UNIQUE NOT NULL,
    icon TEXT,
    display_order INTEGER DEFAULT 0,
    is_active BOOLEAN DEFAULT 1,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_categories_slug ON menu_categories(slug);

-- ============================================
-- MENU ITEMS TABLE
-- ============================================

CREATE TABLE IF NOT EXISTS menu_items (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    description TEXT,
    price DECIMAL(10, 2) NOT NULL,
    category_id INTEGER,
    emoji TEXT,
    image_url TEXT,
    prep_time_minutes INTEGER,
    calories INTEGER,
    is_available BOOLEAN DEFAULT 1,
    is_featured BOOLEAN DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (category_id) REFERENCES menu_categories(id) ON DELETE SET NULL
);

CREATE INDEX IF NOT EXISTS idx_menu_category ON menu_items(category_id);
CREATE INDEX IF NOT EXISTS idx_menu_available ON menu_items(is_available);
CREATE INDEX IF NOT EXISTS idx_menu_featured ON menu_items(is_featured);

-- ============================================
-- ORDERS TABLE
-- ============================================

CREATE TABLE IF NOT EXISTS orders (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    order_id TEXT UNIQUE NOT NULL,
    room_number TEXT NOT NULL,
    guest_name TEXT,
    subtotal DECIMAL(10, 2) NOT NULL,
    tax_rate DECIMAL(5, 4) DEFAULT 0.10,
    tax_amount DECIMAL(10, 2) NOT NULL,
    tip_amount DECIMAL(10, 2) DEFAULT 0,
    total_amount DECIMAL(10, 2) NOT NULL,
    payment_method TEXT CHECK(payment_method IN ('room', 'credit', 'cash', 'digital')),
    status TEXT DEFAULT 'pending' CHECK(status IN ('pending', 'confirmed', 'preparing', 'ready', 'delivered', 'cancelled')),
    special_instructions TEXT,
    order_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    confirmed_date TIMESTAMP,
    delivered_date TIMESTAMP,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (room_number) REFERENCES rooms(room_number) ON DELETE RESTRICT
);

CREATE INDEX IF NOT EXISTS idx_orders_room ON orders(room_number);
CREATE INDEX IF NOT EXISTS idx_orders_status ON orders(status);
CREATE INDEX IF NOT EXISTS idx_orders_date ON orders(order_date);
CREATE INDEX IF NOT EXISTS idx_orders_id ON orders(order_id);

-- ============================================
-- ORDER ITEMS TABLE (Order Details)
-- ============================================

CREATE TABLE IF NOT EXISTS order_items (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    order_id INTEGER NOT NULL,
    menu_item_id INTEGER NOT NULL,
    item_name TEXT NOT NULL,
    quantity INTEGER NOT NULL DEFAULT 1,
    unit_price DECIMAL(10, 2) NOT NULL,
    total_price DECIMAL(10, 2) NOT NULL,
    special_requests TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE,
    FOREIGN KEY (menu_item_id) REFERENCES menu_items(id) ON DELETE RESTRICT
);

CREATE INDEX IF NOT EXISTS idx_order_items_order ON order_items(order_id);
CREATE INDEX IF NOT EXISTS idx_order_items_item ON order_items(menu_item_id);

-- ============================================
-- PAYMENTS TABLE
-- ============================================

CREATE TABLE IF NOT EXISTS payments (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    order_id INTEGER NOT NULL,
    amount DECIMAL(10, 2) NOT NULL,
    payment_method TEXT NOT NULL,
    transaction_id TEXT,
    status TEXT DEFAULT 'pending' CHECK(status IN ('pending', 'completed', 'failed', 'refunded')),
    payment_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    notes TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE
);

CREATE INDEX IF NOT EXISTS idx_payments_order ON payments(order_id);
CREATE INDEX IF NOT EXISTS idx_payments_status ON payments(status);

-- ============================================
-- TIPS TABLE
-- ============================================

CREATE TABLE IF NOT EXISTS tips (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    order_id INTEGER NOT NULL,
    amount DECIMAL(10, 2) NOT NULL,
    percentage DECIMAL(5, 2),
    staff_id INTEGER,
    is_distributed BOOLEAN DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE,
    FOREIGN KEY (staff_id) REFERENCES staff(id) ON DELETE SET NULL
);

CREATE INDEX IF NOT EXISTS idx_tips_order ON tips(order_id);

-- ============================================
-- GUESTS TABLE
-- ============================================

CREATE TABLE IF NOT EXISTS guests (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    email TEXT,
    phone TEXT,
    loyalty_number TEXT UNIQUE,
    total_orders INTEGER DEFAULT 0,
    total_spent DECIMAL(10, 2) DEFAULT 0,
    preferences TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_guests_loyalty ON guests(loyalty_number);

-- ============================================
-- SETTINGS TABLE
-- ============================================

CREATE TABLE IF NOT EXISTS settings (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    setting_key TEXT UNIQUE NOT NULL,
    setting_value TEXT,
    description TEXT,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ============================================
-- AUDIT LOG TABLE
-- ============================================

CREATE TABLE IF NOT EXISTS audit_log (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    table_name TEXT NOT NULL,
    record_id INTEGER,
    action TEXT CHECK(action IN ('INSERT', 'UPDATE', 'DELETE')),
    old_values TEXT,
    new_values TEXT,
    user_id INTEGER,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_audit_table ON audit_log(table_name);
CREATE INDEX IF NOT EXISTS idx_audit_date ON audit_log(created_at);

-- ============================================
-- VIEWS
-- ============================================

-- Order Summary View
CREATE VIEW IF NOT EXISTS v_order_summary AS
SELECT 
    o.id,
    o.order_id,
    o.room_number,
    o.guest_name,
    o.total_amount,
    o.status,
    o.order_date,
    COUNT(oi.id) as item_count
FROM orders o
LEFT JOIN order_items oi ON o.id = oi.order_id
GROUP BY o.id;

-- Revenue by Category View
CREATE VIEW IF NOT EXISTS v_revenue_by_category AS
SELECT 
    mc.name as category_name,
    COUNT(oi.id) as items_sold,
    SUM(oi.total_price) as total_revenue
FROM order_items oi
JOIN menu_items mi ON oi.menu_item_id = mi.id
JOIN menu_categories mc ON mi.category_id = mc.id
JOIN orders o ON oi.order_id = o.id
WHERE o.status != 'cancelled'
GROUP BY mc.id;

-- ============================================
-- TRIGGERS
-- ============================================

-- Update timestamp trigger for orders
CREATE TRIGGER IF NOT EXISTS update_orders_timestamp 
AFTER UPDATE ON orders
BEGIN
    UPDATE orders SET updated_at = CURRENT_TIMESTAMP WHERE id = NEW.id;
END;

-- Update timestamp trigger for menu items
CREATE TRIGGER IF NOT EXISTS update_menu_items_timestamp 
AFTER UPDATE ON menu_items
BEGIN
    UPDATE menu_items SET updated_at = CURRENT_TIMESTAMP WHERE id = NEW.id;
END;

-- ============================================
-- INITIAL DATA
-- ============================================

-- Insert Hotel
INSERT INTO hotel (name, address, phone, email) VALUES 
('Grand Hotel', '123 Luxury Avenue, City Center', '+1-555-0100', 'service@grandhotel.com');

-- Insert Rooms
INSERT INTO rooms (room_number, type, floor, capacity, status, guest_name) VALUES
('101', 'Standard', 1, 2, 'occupied', 'John Smith'),
('102', 'Standard', 1, 2, 'available', NULL),
('201', 'Deluxe', 2, 3, 'occupied', 'Sarah Johnson'),
('202', 'Deluxe', 2, 3, 'available', NULL),
('301', 'Suite', 3, 4, 'occupied', 'Michael Brown'),
('302', 'Suite', 3, 4, 'available', NULL),
('305', 'Presidential Suite', 3, 6, 'occupied', 'VIP Guest');

-- Insert Staff
INSERT INTO staff (name, role, department, extension, email) VALUES
('Alice Cooper', 'Chef', 'Kitchen', '201', 'alice@grandhotel.com'),
('Bob Wilson', 'Server', 'Room Service', '202', 'bob@grandhotel.com'),
('Carol Davis', 'Manager', 'Guest Services', '203', 'carol@grandhotel.com'),
('David Lee', 'Bartender', 'Bar', '204', 'david@grandhotel.com');

-- Insert Menu Categories
INSERT INTO menu_categories (name, slug, icon, display_order) VALUES
('Food', 'food', '🍽️', 1),
('Beverages', 'beverages', '🥤', 2),
('Desserts', 'desserts', '🍰', 3);

-- Insert Menu Items
INSERT INTO menu_items (name, description, price, category_id, emoji, prep_time_minutes, is_available) VALUES
('Club Sandwich', 'Triple-layered with chicken & bacon', 18.99, 1, '🥪', 15, 1),
('Caesar Salad', 'Fresh romaine with parmesan', 14.99, 1, '🥗', 10, 1),
('Grilled Salmon', 'Atlantic salmon with herbs', 32.99, 1, '🐟', 25, 1),
('Beef Steak', 'Premium cut, medium rare', 45.99, 1, '🥩', 30, 1),
('Pasta Carbonara', 'Classic Italian with cream', 22.99, 1, '🍝', 20, 1),
('Chicken Burger', 'Crispy chicken with cheese', 16.99, 1, '🍔', 15, 1),
('Orange Juice', 'Freshly squeezed', 6.99, 2, '🍊', 5, 1),
('Iced Coffee', 'Cold brew with ice', 7.99, 2, '☕', 5, 1),
('Smoothie Bowl', 'Mixed berries & banana', 9.99, 2, '🥤', 8, 1),
('Sparkling Water', 'Premium mineral water', 4.99, 2, '💧', 2, 1),
('Chocolate Cake', 'Rich dark chocolate', 12.99, 3, '🍰', 5, 1),
('Ice Cream Sundae', 'Vanilla with toppings', 10.99, 3, '🍨', 5, 1),
('Fruit Platter', 'Seasonal fresh fruits', 11.99, 3, '🍓', 10, 1),
('Cheesecake', 'New York style', 13.99, 3, '🧀', 5, 1);

-- Insert Settings
INSERT INTO settings (setting_key, setting_value, description) VALUES
('tax_rate', '0.10', 'Default tax rate (10%)'),
('currency', 'USD', 'Default currency'),
('default_tips', '10,15,20,25', 'Default tip percentages'),
('service_hours', '24/7', 'Room service hours');

-- Insert Sample Orders
INSERT INTO orders (order_id, room_number, guest_name, subtotal, tax_rate, tax_amount, tip_amount, total_amount, payment_method, status, order_date) VALUES
('ORD-2026-001', '305', 'VIP Guest', 53.96, 0.10, 5.40, 10.79, 70.15, 'room', 'delivered', '2026-04-22 10:30:00'),
('ORD-2026-002', '201', 'Sarah Johnson', 45.98, 0.10, 4.60, 9.20, 59.78, 'credit', 'preparing', '2026-04-23 14:15:00');

-- Insert Sample Order Items
INSERT INTO order_items (order_id, menu_item_id, item_name, quantity, unit_price, total_price) VALUES
(1, 1, 'Club Sandwich', 2, 18.99, 37.98),
(1, 8, 'Iced Coffee', 2, 7.99, 15.98),
(2, 3, 'Grilled Salmon', 1, 32.99, 32.99),
(2, 11, 'Chocolate Cake', 1, 12.99, 12.99);
