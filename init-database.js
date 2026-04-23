// Database Initialization Script
const sqlite3 = require('sqlite3').verbose();
const fs = require('fs');
const path = require('path');

const dbPath = path.join(__dirname, 'hotel.db');
const schemaPath = path.join(__dirname, 'schema.sql');

// Remove existing database if exists
if (fs.existsSync(dbPath)) {
    console.log('Removing existing database...');
    fs.unlinkSync(dbPath);
}

// Create new database
const db = new sqlite3.Database(dbPath, (err) => {
    if (err) {
        console.error('Error creating database:', err.message);
        return;
    }
    console.log('SQLite database created:', dbPath);
    
    // Read and execute schema
    fs.readFile(schemaPath, 'utf8', (err, sql) => {
        if (err) {
            console.error('Error reading schema file:', err.message);
            db.close();
            return;
        }
        
        console.log('Initializing database schema...');
        db.exec(sql, (err) => {
            if (err) {
                console.error('Error executing schema:', err.message);
            } else {
                console.log('✓ Database schema initialized successfully');
                console.log('✓ Tables created: hotel, rooms, staff, menu_categories, menu_items, orders, order_items, payments, tips, guests, settings, audit_log');
                console.log('✓ Views created: v_order_summary, v_revenue_by_category');
                console.log('✓ Sample data inserted');
            }
            db.close();
        });
    });
});
