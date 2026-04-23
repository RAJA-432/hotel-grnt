// Hotel Customer Service Backend Server
// Requires: npm install express sqlite3 cors body-parser

const express = require('express');
const sqlite3 = require('sqlite3').verbose();
const cors = require('cors');
const bodyParser = require('body-parser');
const path = require('path');

const app = express();
const PORT = 3000;

// Middleware
app.use(cors());
app.use(bodyParser.json());
app.use(express.static(path.join(__dirname)));

// Database Connection
const db = new sqlite3.Database('./hotel.db', (err) => {
    if (err) {
        console.error('Error connecting to database:', err.message);
    } else {
        console.log('Connected to SQLite database');
        initializeDatabase();
    }
});

// Initialize Database
function initializeDatabase() {
    const fs = require('fs');
    const schema = fs.readFileSync('./schema.sql', 'utf8');
    db.exec(schema, (err) => {
        if (err) {
            console.error('Error initializing database:', err.message);
        } else {
            console.log('Database schema initialized');
        }
    });
}

// Generate Order ID
function generateOrderId() {
    const year = new Date().getFullYear();
    const random = Math.floor(Math.random() * 1000).toString().padStart(3, '0');
    return `ORD-${year}-${random}`;
}

// ============================================
// API ROUTES
// ============================================

// Get all menu items
app.get('/api/menu', (req, res) => {
    const { category } = req.query;
    let query = `
        SELECT mi.*, mc.name as category_name, mc.slug as category_slug
        FROM menu_items mi
        LEFT JOIN menu_categories mc ON mi.category_id = mc.id
        WHERE mi.is_available = 1
    `;
    
    if (category) {
        query += ` AND mc.slug = '${category}'`;
    }
    
    query += ` ORDER BY mi.name`;
    
    db.all(query, [], (err, rows) => {
        if (err) {
            res.status(500).json({ error: err.message });
            return;
        }
        res.json({ success: true, data: rows });
    });
});

// Get menu categories
app.get('/api/categories', (req, res) => {
    db.all('SELECT * FROM menu_categories WHERE is_active = 1 ORDER BY display_order', [], (err, rows) => {
        if (err) {
            res.status(500).json({ error: err.message });
            return;
        }
        res.json({ success: true, data: rows });
    });
});

// Get all rooms
app.get('/api/rooms', (req, res) => {
    db.all('SELECT * FROM rooms ORDER BY room_number', [], (err, rows) => {
        if (err) {
            res.status(500).json({ error: err.message });
            return;
        }
        res.json({ success: true, data: rows });
    });
});

// Get available rooms
app.get('/api/rooms/available', (req, res) => {
    db.all("SELECT * FROM rooms WHERE status = 'available' ORDER BY room_number", [], (err, rows) => {
        if (err) {
            res.status(500).json({ error: err.message });
            return;
        }
        res.json({ success: true, data: rows });
    });
});

// Get room by number
app.get('/api/rooms/:roomNumber', (req, res) => {
    const { roomNumber } = req.params;
    db.get('SELECT * FROM rooms WHERE room_number = ?', [roomNumber], (err, row) => {
        if (err) {
            res.status(500).json({ error: err.message });
            return;
        }
        if (!row) {
            res.status(404).json({ success: false, message: 'Room not found' });
            return;
        }
        res.json({ success: true, data: row });
    });
});

// Create new order
app.post('/api/orders', (req, res) => {
    const { roomNumber, guestName, items, paymentMethod, tipAmount, specialInstructions } = req.body;
    
    if (!roomNumber || !items || items.length === 0) {
        res.status(400).json({ success: false, message: 'Invalid order data' });
        return;
    }
    
    const orderId = generateOrderId();
    const subtotal = items.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    const taxRate = 0.10;
    const taxAmount = subtotal * taxRate;
    const tip = tipAmount || 0;
    const total = subtotal + taxAmount + tip;
    
    const orderSql = `
        INSERT INTO orders (order_id, room_number, guest_name, subtotal, tax_rate, tax_amount, tip_amount, total_amount, payment_method, status, special_instructions)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 'confirmed', ?)
    `;
    
    db.run(orderSql, [orderId, roomNumber, guestName, subtotal, taxRate, taxAmount, tip, total, paymentMethod, specialInstructions], function(err) {
        if (err) {
            res.status(500).json({ error: err.message });
            return;
        }
        
        const orderIdDb = this.lastID;
        const itemSql = `
            INSERT INTO order_items (order_id, menu_item_id, item_name, quantity, unit_price, total_price)
            VALUES (?, ?, ?, ?, ?, ?)
        `;
        
        const insertItems = items.map(item => {
            return new Promise((resolve, reject) => {
                db.run(itemSql, [orderIdDb, item.id, item.name, item.quantity, item.price, item.price * item.quantity], (err) => {
                    if (err) reject(err);
                    else resolve();
                });
            });
        });
        
        Promise.all(insertItems)
            .then(() => {
                res.json({
                    success: true,
                    message: 'Order placed successfully',
                    data: {
                        orderId,
                        roomNumber,
                        total,
                        estimatedTime: '25-30 mins'
                    }
                });
            })
            .catch(err => {
                res.status(500).json({ error: err.message });
            });
    });
});

// Get all orders
app.get('/api/orders', (req, res) => {
    const { roomNumber, status } = req.query;
    let query = `
        SELECT o.*, GROUP_CONCAT(oi.item_name || ' x' || oi.quantity) as items
        FROM orders o
        LEFT JOIN order_items oi ON o.id = oi.order_id
        WHERE 1=1
    `;
    
    const params = [];
    
    if (roomNumber) {
        query += ` AND o.room_number = ?`;
        params.push(roomNumber);
    }
    
    if (status) {
        query += ` AND o.status = ?`;
        params.push(status);
    }
    
    query += ` GROUP BY o.id ORDER BY o.order_date DESC`;
    
    db.all(query, params, (err, rows) => {
        if (err) {
            res.status(500).json({ error: err.message });
            return;
        }
        res.json({ success: true, data: rows });
    });
});

// Get order by ID
app.get('/api/orders/:orderId', (req, res) => {
    const { orderId } = req.params;
    
    const orderSql = 'SELECT * FROM orders WHERE order_id = ?';
    const itemsSql = `
        SELECT oi.*, mi.emoji
        FROM order_items oi
        LEFT JOIN menu_items mi ON oi.menu_item_id = mi.id
        WHERE oi.order_id = (SELECT id FROM orders WHERE order_id = ?)
    `;
    
    db.get(orderSql, [orderId], (err, order) => {
        if (err) {
            res.status(500).json({ error: err.message });
            return;
        }
        if (!order) {
            res.status(404).json({ success: false, message: 'Order not found' });
            return;
        }
        
        db.all(itemsSql, [orderId], (err, items) => {
            if (err) {
                res.status(500).json({ error: err.message });
                return;
            }
            
            res.json({
                success: true,
                data: { ...order, items }
            });
        });
    });
});

// Update order status
app.put('/api/orders/:orderId/status', (req, res) => {
    const { orderId } = req.params;
    const { status } = req.body;
    
    const validStatuses = ['pending', 'confirmed', 'preparing', 'ready', 'delivered', 'cancelled'];
    if (!validStatuses.includes(status)) {
        res.status(400).json({ success: false, message: 'Invalid status' });
        return;
    }
    
    let updateSql = 'UPDATE orders SET status = ?';
    const params = [status];
    
    if (status === 'delivered') {
        updateSql += ', delivered_date = CURRENT_TIMESTAMP';
    } else if (status === 'confirmed') {
        updateSql += ', confirmed_date = CURRENT_TIMESTAMP';
    }
    
    updateSql += ' WHERE order_id = ?';
    params.push(orderId);
    
    db.run(updateSql, params, function(err) {
        if (err) {
            res.status(500).json({ error: err.message });
            return;
        }
        if (this.changes === 0) {
            res.status(404).json({ success: false, message: 'Order not found' });
            return;
        }
        res.json({ success: true, message: `Order status updated to ${status}` });
    });
});

// Get staff list
app.get('/api/staff', (req, res) => {
    const { department } = req.query;
    let query = 'SELECT * FROM staff WHERE is_active = 1';
    const params = [];
    
    if (department) {
        query += ' AND department = ?';
        params.push(department);
    }
    
    db.all(query, params, (err, rows) => {
        if (err) {
            res.status(500).json({ error: err.message });
            return;
        }
        res.json({ success: true, data: rows });
    });
});

// Get hotel settings
app.get('/api/settings', (req, res) => {
    db.all('SELECT * FROM settings', [], (err, rows) => {
        if (err) {
            res.status(500).json({ error: err.message });
            return;
        }
        
        const settings = {};
        rows.forEach(row => {
            settings[row.setting_key] = row.setting_value;
        });
        
        res.json({ success: true, data: settings });
    });
});

// Get dashboard statistics
app.get('/api/stats', (req, res) => {
    const stats = {};
    
    const queries = {
        totalOrders: 'SELECT COUNT(*) as count FROM orders',
        totalRevenue: 'SELECT SUM(total_amount) as revenue FROM orders WHERE status != "cancelled"',
        pendingOrders: 'SELECT COUNT(*) as count FROM orders WHERE status IN ("pending", "confirmed", "preparing")',
        totalTips: 'SELECT SUM(tip_amount) as tips FROM orders WHERE status != "cancelled"'
    };
    
    let completed = 0;
    
    Object.keys(queries).forEach(key => {
        db.get(queries[key], [], (err, row) => {
            if (err) {
                stats[key] = 0;
            } else {
                stats[key] = row[key === 'totalRevenue' || key === 'totalTips' ? key : 'count'] || 0;
            }
            completed++;
            
            if (completed === Object.keys(queries).length) {
                res.json({ success: true, data: stats });
            }
        });
    });
});

// ============================================
// START SERVER
// ============================================

app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
    console.log(`API available at http://localhost:${PORT}/api`);
});

// Graceful shutdown
process.on('SIGTERM', () => {
    db.close(() => {
        console.log('Database connection closed');
        process.exit(0);
    });
});
