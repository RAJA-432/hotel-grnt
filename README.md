# 🏨 Grand Hotel Customer Service Application

A modern web application for hotel room service ordering, billing, and tipping system.

## 📁 Project Structure

```
hartick/
├── index.html          # Main HTML file
├── style.css           # Modern styling with gradients
├── script.js           # Frontend JavaScript (API-connected)
├── server.js           # Node.js backend server
├── schema.sql          # SQLite database schema
├── database.json       # JSON database (alternative)
├── init-database.js    # Database initialization script
├── package.json        # Node.js dependencies
└── README.md           # This file
```

## 🚀 Quick Start

### Option 1: Frontend Only (No Backend)

Simply open `index.html` in your browser - it works standalone with demo data!

### Option 2: Full Stack with Database

#### Step 1: Install Dependencies
```bash
cd D:\hartick
npm install
```

#### Step 2: Initialize Database
```bash
npm run init-db
```

#### Step 3: Start Server
```bash
npm start
```

#### Step 4: Open Application
Visit: `http://localhost:3000`

## 🗄️ Database Features

### Tables Created:
- **hotel** - Hotel information
- **rooms** - Room details and occupancy
- **staff** - Staff directory
- **menu_categories** - Food categories
- **menu_items** - Menu items with pricing
- **orders** - Customer orders
- **order_items** - Order line items
- **payments** - Payment records
- **tips** - Tip tracking
- **guests** - Guest information
- **settings** - Application settings
- **audit_log** - Activity logging

### Sample Data Included:
- 7 rooms (Standard, Deluxe, Suite, Presidential)
- 14 menu items across 3 categories
- 4 staff members
- 2 sample orders
- Default tax rate (10%) and tip percentages

## 🔌 API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/menu` | Get all menu items |
| GET | `/api/menu?category=food` | Get items by category |
| GET | `/api/categories` | Get menu categories |
| GET | `/api/rooms` | Get all rooms |
| GET | `/api/rooms/:roomNumber` | Get specific room |
| POST | `/api/orders` | Create new order |
| GET | `/api/orders` | Get all orders |
| GET | `/api/orders/:orderId` | Get order details |
| PUT | `/api/orders/:orderId/status` | Update order status |
| GET | `/api/staff` | Get staff list |
| GET | `/api/settings` | Get app settings |
| GET | `/api/stats` | Get dashboard statistics |

## ✨ Features

### For Guests:
- 🍽️ Browse menu with categories
- 🛒 Add items to cart
- 💳 Multiple payment options
- 💝 Flexible tipping (percentages + custom)
- 📱 Mobile-responsive design
- ✅ Order confirmation with details

### For Staff (API):
- 📊 View all orders
- 🔄 Update order status
- 📈 Revenue tracking
- 👥 Guest management
- 💰 Tip distribution

## 🎨 Design Features

- Modern gradient color scheme (purple/blue)
- Smooth animations and transitions
- Card-based responsive layout
- Custom scrollbars
- Professional hotel branding

## 🛠️ Technologies

- **Frontend:** HTML5, CSS3, JavaScript (ES6+)
- **Backend:** Node.js, Express
- **Database:** SQLite
- **API:** RESTful API

## 📝 Default Settings

- **Tax Rate:** 10%
- **Tip Options:** 10%, 15%, 20%, 25%
- **Currency:** USD
- **Service Hours:** 24/7 Room Service

## 🔧 Development

### Run in development mode:
```bash
npm run dev
```

### Database Schema Changes:
Edit `schema.sql` and run:
```bash
npm run init-db
```

## 📊 Sample Orders

The database includes sample orders:
- **ORD-2026-001:** Room 305, $70.15 (delivered)
- **ORD-2026-002:** Room 201, $59.78 (preparing)

## 🎯 Future Enhancements

- [ ] User authentication
- [ ] Real-time order tracking
- [ ] Push notifications
- [ ] Multi-language support
- [ ] Payment gateway integration
- [ ] Analytics dashboard
- [ ] Inventory management

## 📄 License

MIT License - Grand Hotel Service

## 📞 Support

For help, contact: service@grandhotel.com or ext. 24/7
