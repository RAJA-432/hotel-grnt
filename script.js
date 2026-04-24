// ============================================
// GRAND HOTEL - COMPLETE JAVASCRIPT
// Authentication, Booking, Dining, Dashboard & Admin
// ============================================

// API Configuration
const API_URL = 'http://localhost:3000/api';
let currentUser = null;
let userType = 'guest'; // guest, employee, admin

// ============================================
// INITIALIZATION
// ============================================

document.addEventListener('DOMContentLoaded', () => {
    initializeApp();
});

async function initializeApp() {
    // Check for saved session
    const savedUser = localStorage.getItem('hotelUser');
    if (savedUser) {
        currentUser = JSON.parse(savedUser);
        updateUIForLoggedInUser();
    }
    
    // Initialize custom cursor
    initCustomCursor();
    
    // Simulate loading
    simulateLoading();
    
    // Show app immediately - no login required to browse
    showApp();
}

function simulateLoading() {
    const progress = document.getElementById('loadingProgress');
    const loadingScreen = document.getElementById('loadingScreen');
    
    setTimeout(() => {
        loadingScreen.style.display = 'none';
    }, 3000);
}

// ============================================
// CUSTOM CURSOR
// ============================================

function initCustomCursor() {
    const cursor = document.getElementById('customCursor');
    const follower = document.getElementById('cursorFollower');
    
    if (!cursor || !follower) return;
    
    let posX = 0, posY = 0;
    let mouseX = 0, mouseY = 0;
    
    document.addEventListener('mousemove', (e) => {
        mouseX = e.clientX;
        mouseY = e.clientY;
        
        cursor.style.left = mouseX + 'px';
        cursor.style.top = mouseY + 'px';
    });
    
    // Smooth follower
    setInterval(() => {
        posX += (mouseX - posX) / 9;
        posY += (mouseY - posY) / 9;
        
        follower.style.left = posX + 'px';
        follower.style.top = posY + 'px';
    }, 15);
    
    // Add hover effects
    const clickables = document.querySelectorAll('a, button, .service-card, .room-card, .restaurant-card');
    clickables.forEach(el => {
        el.addEventListener('mouseenter', () => {
            cursor.style.transform = 'translate(-50%, -50%) scale(1.5)';
            follower.style.transform = 'translate(-50%, -50%) scale(1.5)';
        });
        el.addEventListener('mouseleave', () => {
            cursor.style.transform = 'translate(-50%, -50%) scale(1)';
            follower.style.transform = 'translate(-50%, -50%) scale(1)';
        });
    });
}

// ============================================
// AUTHENTICATION
// ============================================

function showLoginModal() {
    document.getElementById('loginModal').style.display = 'flex';
}

function closeLoginModal() {
    document.getElementById('loginModal').style.display = 'none';
}

function showSignupModal() {
    document.getElementById('signupModal').style.display = 'flex';
    document.getElementById('loginModal').style.display = 'none';
}

function closeSignupModal() {
    document.getElementById('signupModal').style.display = 'none';
    showLoginModal();
}

// Login Form Handler
document.getElementById('loginForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    
    const email = document.getElementById('loginEmail').value;
    const password = document.getElementById('loginPassword').value;
    const loginBtn = e.target.querySelector('.btn-login');
    
    // Show loading
    loginBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Signing in...';
    loginBtn.disabled = true;
    
    try {
        // Simulate API call
        await new Promise(resolve => setTimeout(resolve, 1500));
        
        // Mock authentication (replace with real API)
        const user = {
            id: 1,
            name: email.split('@')[0],
            email: email,
            role: userType,
            room: userType === 'guest' ? '305' : null,
            avatar: '👤'
        };
        
        currentUser = user;
        localStorage.setItem('hotelUser', JSON.stringify(user));
        
        closeLoginModal();
        updateUIForLoggedInUser();
        showNotification('Welcome back, ' + user.name + '!', 'success');
        
        // If there was a pending action, execute it
        if (pendingAction) {
            pendingAction();
            pendingAction = null;
        }
        
    } catch (error) {
        showNotification('Login failed. Please try again.', 'error');
    } finally {
        loginBtn.innerHTML = '<span>Sign In</span><i class="fas fa-arrow-right"></i>';
        loginBtn.disabled = false;
    }
});

// Signup Form Handler (Optional)
document.getElementById('signupForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    
    const name = document.getElementById('signupName').value;
    const email = document.getElementById('signupEmail').value;
    const phone = document.getElementById('signupPhone').value;
    const password = document.getElementById('signupPassword').value;
    const confirmPassword = document.getElementById('signupConfirmPassword').value;
    
    if (password !== confirmPassword) {
        showNotification('Passwords do not match!', 'error');
        return;
    }
    
    const signupBtn = e.target.querySelector('.btn-signup');
    signupBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Creating account...';
    signupBtn.disabled = true;
    
    try {
        await new Promise(resolve => setTimeout(resolve, 1500));
        
        const user = {
            id: Date.now(),
            name: name,
            email: email,
            phone: phone,
            role: 'guest',
            room: null,
            avatar: '👤'
        };
        
        currentUser = user;
        localStorage.setItem('hotelUser', JSON.stringify(user));
        
        closeSignupModal();
        updateUIForLoggedInUser();
        showNotification('Account created successfully! Welcome to Grand Hotel.', 'success');
        
        // If there was a pending action, execute it
        if (pendingAction) {
            pendingAction();
            pendingAction = null;
        }
        
    } catch (error) {
        showNotification('Signup failed. Please try again.', 'error');
    } finally {
        signupBtn.innerHTML = '<span>Create Account</span><i class="fas fa-check"></i>';
        signupBtn.disabled = false;
    }
});

// Login Tabs
document.querySelectorAll('.login-tab').forEach(tab => {
    tab.addEventListener('click', () => {
        document.querySelectorAll('.login-tab').forEach(t => t.classList.remove('active'));
        tab.classList.add('active');
        userType = tab.dataset.type;
    });
});

function logout() {
    localStorage.removeItem('hotelUser');
    currentUser = null;
    updateUIForGuest();
    showNotification('You have been logged out. You can continue browsing.', 'info');
}

// Variable to store pending action that requires login
let pendingAction = null;

// Check if user is logged in, if not show login modal with optional action
function requireLogin(action = null) {
    if (!currentUser) {
        pendingAction = action;
        showLoginModal();
        return false;
    }
    return true;
}

// ============================================
// APP DISPLAY
// ============================================

function showApp() {
    document.getElementById('appContainer').style.display = 'block';
    
    // Update user info if logged in
    if (currentUser) {
        updateUIForLoggedInUser();
    } else {
        updateUIForGuest();
    }
    
    // Load data
    loadFeaturedRooms();
    loadTestimonials();
    loadRestaurants();
    loadDashboard();
    
    // Navigate to home
    navigateTo('home');
}

function updateUIForLoggedInUser() {
    document.getElementById('userName').textContent = currentUser.name;
    document.getElementById('userRole').textContent = currentUser.room || currentUser.role;
    document.getElementById('userAvatar').textContent = currentUser.avatar || '👤';
    document.getElementById('dashboardUserName').textContent = currentUser.name;
    document.getElementById('navLoginBtn').style.display = 'none';
}

function updateUIForGuest() {
    document.getElementById('userName').textContent = 'Browse Mode';
    document.getElementById('userRole').textContent = 'Explore our hotel';
    document.getElementById('userAvatar').textContent = '👤';
    document.getElementById('dashboardUserName').textContent = 'Guest';
    document.getElementById('navLoginBtn').style.display = 'inline-flex';
}

// ============================================
// NAVIGATION
// ============================================

function navigateTo(section) {
    // Update nav links
    document.querySelectorAll('.nav-link').forEach(link => {
        link.classList.remove('active');
        if (link.dataset.section === section) {
            link.classList.add('active');
        }
    });
    
    // Show section
    document.querySelectorAll('.section').forEach(sec => {
        sec.classList.remove('active');
    });
    
    const targetSection = document.getElementById(section + 'Section');
    if (targetSection) {
        targetSection.classList.add('active');
    }
    
    // Close mobile menu
    document.getElementById('mobileMenuBtn').classList.remove('active');
    
    // Scroll to top
    window.scrollTo({ top: 0, behavior: 'smooth' });
}

// Navigation event listeners
document.querySelectorAll('.nav-link').forEach(link => {
    link.addEventListener('click', (e) => {
        e.preventDefault();
        navigateTo(link.dataset.section);
    });
});

// Mobile menu
document.getElementById('mobileMenuBtn').addEventListener('click', function() {
    this.classList.toggle('active');
    // Add mobile menu toggle logic here
});

// ============================================
// HOME SECTION - DYNAMIC CONTENT
// ============================================

function loadFeaturedRooms() {
    const rooms = [
        { type: 'Standard', name: 'Deluxe King Room', price: 199, features: ['King Bed', 'City View', '40m²'], image: 'https://images.unsplash.com/photo-1611892440504-42a792e24d32?w=400&q=80' },
        { type: 'Deluxe', name: 'Executive Suite', price: 349, features: ['2 Queen Beds', 'Ocean View', '65m²'], image: 'https://images.unsplash.com/photo-1590490360182-c33d57733427?w=400&q=80' },
        { type: 'Suite', name: 'Presidential Suite', price: 899, features: ['3 Bedrooms', 'Panoramic View', '200m²'], image: 'https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?w=400&q=80' },
        { type: 'Premium', name: 'Garden Villa', price: 599, features: ['Private Pool', 'Garden', '120m²'], image: 'https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?w=400&q=80' }
    ];
    
    const container = document.getElementById('featuredRooms');
    container.innerHTML = rooms.map(room => `
        <div class="room-card">
            <img src="${room.image}" alt="${room.name}" class="room-card-img">
            <div class="room-details">
                <div class="room-type">${room.type}</div>
                <h3 class="room-name">${room.name}</h3>
                <div class="room-features">
                    ${room.features.map(f => `<span>• ${f}</span>`).join('')}
                </div>
                <div class="room-price">
                    <div class="price">$${room.price}<span>/night</span></div>
                    <button class="book-btn" onclick="navigateTo('booking')">Book Now</button>
                </div>
            </div>
        </div>
    `).join('');
}

function loadTestimonials() {
    const testimonials = [
        { name: 'Sarah Johnson', location: 'New York', rating: 5, text: 'Absolutely stunning hotel! The service was impeccable and the room was luxurious. Will definitely come back!', avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=100&q=80' },
        { name: 'Michael Chen', location: 'Singapore', rating: 5, text: 'Best hotel experience ever. The dining options are world-class and the staff went above and beyond.', avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100&q=80' },
        { name: 'Emma Williams', location: 'London', rating: 5, text: 'Perfect location, beautiful rooms, and amazing spa. Our anniversary trip was made special by Grand Hotel.', avatar: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=100&q=80' }
    ];
    
    const container = document.getElementById('testimonials');
    container.innerHTML = testimonials.map(t => `
        <div class="testimonial-card">
            <div class="testimonial-stars">${'★'.repeat(t.rating)}</div>
            <p class="testimonial-text">"${t.text}"</p>
            <div class="testimonial-author">
                <img src="${t.avatar}" alt="${t.name}" class="testimonial-avatar">
                <div class="author-info">
                    <h4>${t.name}</h4>
                    <p>${t.location}</p>
                </div>
            </div>
        </div>
    `).join('');
}

// ============================================
// BOOKING SECTION
// ============================================

function searchRooms() {
    const checkIn = document.getElementById('checkInDate').value;
    const checkOut = document.getElementById('checkOutDate').value;
    const guests = document.getElementById('guestCount').value;
    const roomType = document.getElementById('roomType').value;
    
    // Set default dates if not selected
    const today = new Date();
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);
    
    const searchCheckIn = checkIn || today.toISOString().split('T')[0];
    const searchCheckOut = checkOut || tomorrow.toISOString().split('T')[0];
    
    const allRooms = [
        { id: 101, type: 'Standard', name: 'Standard King Room', price: 149, guests: 2, size: '35m²', amenities: ['WiFi', 'TV', 'Mini Bar'], image: 'https://images.unsplash.com/photo-1611892440504-42a792e24d32?w=400&q=80', available: true },
        { id: 102, type: 'Standard', name: 'Standard Twin Room', price: 139, guests: 2, size: '35m²', amenities: ['WiFi', 'TV', 'City View'], image: 'https://images.unsplash.com/photo-1595526114035-0d45ed16cfbf?w=400&q=80', available: true },
        { id: 201, type: 'Deluxe', name: 'Deluxe Ocean View', price: 249, guests: 3, size: '50m²', amenities: ['Ocean View', 'Balcony', 'Jacuzzi'], image: 'https://images.unsplash.com/photo-1590490360182-c33d57733427?w=400&q=80', available: true },
        { id: 202, type: 'Deluxe', name: 'Deluxe Garden Suite', price: 279, guests: 3, size: '55m²', amenities: ['Garden View', 'Living Room', 'Kitchenette'], image: 'https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?w=400&q=80', available: true },
        { id: 301, type: 'Suite', name: 'Executive Suite', price: 449, guests: 4, size: '85m²', amenities: ['Panoramic View', '2 Bedrooms', 'Butler Service'], image: 'https://images.unsplash.com/photo-1566665797739-1674de7a421a?w=400&q=80', available: true },
        { id: 302, type: 'Suite', name: 'Family Suite', price: 399, guests: 6, size: '95m²', amenities: ['3 Bedrooms', 'Kitchen', 'Kids Area'], image: 'https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?w=400&q=80', available: true },
        { id: 401, type: 'Presidential', name: 'Presidential Penthouse', price: 999, guests: 6, size: '250m²', amenities: ['Private Elevator', 'Rooftop Terrace', 'Personal Chef'], image: 'https://images.unsplash.com/photo-1631049307264-da0ec9d70304?w=400&q=80', available: true },
        { id: 402, type: 'Presidential', name: 'Royal Villa', price: 1499, guests: 8, size: '400m²', amenities: ['Private Pool', 'Cinema Room', '24/7 Butler'], image: 'https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?w=400&q=80', available: false }
    ];
    
    // Filter rooms
    let filteredRooms = allRooms;
    
    if (roomType !== 'all') {
        filteredRooms = filteredRooms.filter(r => r.type === roomType);
    }
    
    const container = document.getElementById('roomsList');
    container.innerHTML = filteredRooms.map(room => `
        <div class="room-card" style="display: grid; grid-template-columns: 1fr 2fr; gap: 0;">
            <img src="${room.image}" alt="${room.name}" class="room-card-img" style="height: 100%; border-radius: var(--radius-lg) 0 0 var(--radius-lg);">
            <div class="room-details" style="display: flex; flex-direction: column; justify-content: space-between;">
                <div>
                    <div class="room-type">${room.type}</div>
                    <h3 class="room-name">${room.name}</h3>
                    <div class="room-features">
                        <span>👥 ${room.guests} Guests</span>
                        <span>📐 ${room.size}</span>
                        ${room.amenities.map(a => `<span>• ${a}</span>`).join('')}
                    </div>
                </div>
                <div class="room-price">
                    <div class="price">$${room.price}<span>/night</span></div>
                    <button class="book-btn" ${!room.available ? 'disabled style="opacity:0.5;cursor:not-allowed;"' : ''} onclick="bookRoom(${room.id})">
                        ${room.available ? 'Book Now' : 'Unavailable'}
                    </button>
                </div>
            </div>
        </div>
    `).join('');
}

async function bookRoom(roomId) {
    if (!requireLogin(() => bookRoom(roomId))) {
        return;
    }
    
    const checkIn = document.getElementById('checkInDate').value;
    const checkOut = document.getElementById('checkOutDate').value;
    
    if (!checkIn || !checkOut) {
        showNotification('Please select check-in and check-out dates', 'warning');
        return;
    }
    
    const confirmBooking = confirm('Confirm booking for this room?');
    if (!confirmBooking) return;
    
    showNotification('Booking confirmed! Check your dashboard for details.', 'success');
    navigateTo('dashboard');
}

// Set default dates
const today = new Date();
const tomorrow = new Date(today);
tomorrow.setDate(tomorrow.getDate() + 1);
document.getElementById('checkInDate').value = today.toISOString().split('T')[0];
document.getElementById('checkOutDate').value = tomorrow.toISOString().split('T')[0];

// Initial room search
searchRooms();

// ============================================
// DINING SECTION
// ============================================

function loadRestaurants() {
    const restaurants = [
        { id: 1, name: 'Le Gourmet', cuisine: 'French Fine Dining', rating: 5, image: 'https://images.unsplash.com/photo-1514933651103-005eec06c04b?w=400&q=80', hours: '18:00 - 23:00', type: 'fine-dining' },
        { id: 2, name: 'Sakura', cuisine: 'Japanese Sushi Bar', rating: 5, image: 'https://images.unsplash.com/photo-1579871494447-9811cf80d66c?w=400&q=80', hours: '12:00 - 22:00', type: 'fine-dining' },
        { id: 3, name: 'Bella Italia', cuisine: 'Italian Trattoria', rating: 4, image: 'https://images.unsplash.com/photo-1559339352-11d035aa65de?w=400&q=80', hours: '11:00 - 23:00', type: 'casual' },
        { id: 4, name: 'The Steakhouse', cuisine: 'American Grill', rating: 5, image: 'https://images.unsplash.com/photo-1544025162-d76690b67f61?w=400&q=80', hours: '17:00 - 00:00', type: 'fine-dining' },
        { id: 5, name: 'Sky Lounge', cuisine: 'Cocktails & Tapas', rating: 4, image: 'https://images.unsplash.com/photo-1514362545857-3bc16c4c7d1b?w=400&q=80', hours: '16:00 - 02:00', type: 'bar' },
        { id: 6, name: 'Café Vienna', cuisine: 'Café & Pastries', rating: 4, image: 'https://images.unsplash.com/photo-1554118174-178936015fc5?w=400&q=80', hours: '06:00 - 22:00', type: 'casual' },
        { id: 7, name: 'Ocean Blue', cuisine: 'Seafood Restaurant', rating: 5, image: 'https://images.unsplash.com/photo-1534353473418-4cfa695f87bd?w=400&q=80', hours: '12:00 - 23:00', type: 'fine-dining' },
        { id: 8, name: '24/7 Room Service', cuisine: 'International', rating: 4, image: 'https://images.unsplash.com/photo-1585238342024-78d387f4a707?w=400&q=80', hours: 'Open 24 Hours', type: 'room-service' }
    ];
    
    const container = document.getElementById('restaurantsGrid');
    container.innerHTML = restaurants.map(rest => `
        <div class="restaurant-card">
            <img src="${rest.image}" alt="${rest.name}" class="restaurant-img">
            <div class="restaurant-info">
                <h3 class="restaurant-name">${rest.name}</h3>
                <div class="restaurant-cuisine">${rest.cuisine}</div>
                <div class="restaurant-rating">
                    <span class="stars">${'★'.repeat(rest.rating)}</span>
                    <span>(${rest.rating}.0)</span>
                </div>
                <div class="restaurant-hours">
                    <i class="far fa-clock"></i> ${rest.hours}
                </div>
                <div class="restaurant-actions">
                    <button class="btn btn-primary" onclick="makeReservation(${rest.id})">Reserve</button>
                    <button class="btn btn-outline" style="border-color: var(--primary-color); color: var(--primary-color);" onclick="viewMenu(${rest.id})">Menu</button>
                </div>
            </div>
        </div>
    `).join('');
    
    // Populate restaurant select
    const select = document.getElementById('restaurantSelect');
    select.innerHTML = '<option value="">Select Restaurant</option>' + 
        restaurants.map(r => `<option value="${r.id}">${r.name}</option>`).join('');
}

// Dining tabs
document.querySelectorAll('.dining-tab').forEach(tab => {
    tab.addEventListener('click', () => {
        document.querySelectorAll('.dining-tab').forEach(t => t.classList.remove('active'));
        tab.classList.add('active');
        
        const category = tab.dataset.category;
        const cards = document.querySelectorAll('.restaurant-card');
        
        cards.forEach(card => {
            if (category === 'all' || card.dataset.category === category) {
                card.style.display = 'block';
            } else {
                card.style.display = 'none';
            }
        });
    });
});

function makeReservation(restaurantId) {
    if (!requireLogin(() => makeReservation(restaurantId))) {
        return;
    }
    
    const date = document.getElementById('reservationDate').value;
    const time = document.getElementById('reservationTime').value;
    const guests = document.getElementById('reservationGuests').value;
    
    if (!date || !time || !guests) {
        showNotification('Please fill in all reservation details', 'warning');
        document.getElementById('reservationDate').focus();
        return;
    }
    
    showNotification(`Table reserved successfully! Confirmation sent to your email.`, 'success');
}

function viewMenu(restaurantId) {
    showNotification('Menu feature coming soon!', 'info');
}

// Reservation form handler
document.getElementById('reservationForm').addEventListener('submit', (e) => {
    e.preventDefault();
    makeReservation(document.getElementById('restaurantSelect').value);
});

// ============================================
// DASHBOARD
// ============================================

function loadDashboard() {
    // Simulate loading dashboard data
    const stats = {
        bookings: 3,
        orders: 2,
        spent: 1247,
        points: 2450
    };
    
    document.getElementById('dashTotalBookings').textContent = stats.bookings;
    document.getElementById('dashActiveOrders').textContent = stats.orders;
    document.getElementById('dashTotalSpent').textContent = '$' + stats.spent;
    document.getElementById('dashLoyaltyPoints').textContent = stats.points;
    
    // Load activity
    loadActivity();
    
    // Load reservations
    loadReservations();
    
    // Initialize chart
    initSpendingChart();
}

function loadActivity() {
    const activities = [
        { icon: '🛏️', title: 'Room Booking Confirmed', desc: 'Deluxe Ocean View - Check-in May 15', time: '2 hours ago' },
        { icon: '🍽️', title: 'Restaurant Reservation', desc: 'Le Gourmet - Table for 2 at 8 PM', time: '5 hours ago' },
        { icon: '🛎️', title: 'Room Service Order', desc: 'Order #ORD-2026-045 delivered', time: '1 day ago' },
        { icon: '💳', title: 'Payment Processed', desc: '$247.50 charged to room', time: '2 days ago' },
        { icon: '⭐', title: 'Loyalty Points Earned', desc: '+150 points from recent stay', time: '3 days ago' }
    ];
    
    const container = document.getElementById('activityList');
    container.innerHTML = activities.map(activity => `
        <div class="activity-item">
            <div class="activity-icon">${activity.icon}</div>
            <div class="activity-details">
                <h4>${activity.title}</h4>
                <p>${activity.desc}</p>
            </div>
            <div class="activity-time">${activity.time}</div>
        </div>
    `).join('');
}

function loadReservations() {
    const reservations = [
        { title: 'Dinner at Le Gourmet', date: 'Today, 8:00 PM', guests: 2, status: 'confirmed' },
        { title: 'Spa Appointment', date: 'Tomorrow, 10:00 AM', guests: 1, status: 'pending' },
        { title: 'Airport Transfer', date: 'May 20, 6:00 AM', guests: 2, status: 'confirmed' }
    ];
    
    const container = document.getElementById('reservationsList');
    container.innerHTML = reservations.map(res => `
        <div class="reservation-item">
            <div class="reservation-info">
                <h4>${res.title}</h4>
                <p>${res.date} • ${res.guests} guests</p>
            </div>
            <span class="reservation-status status-${res.status}">${res.status}</span>
        </div>
    `).join('');
}

function initSpendingChart() {
    const ctx = document.getElementById('spendingChart');
    if (!ctx) return;
    
    // Simple canvas chart (you can use Chart.js for more advanced charts)
    const canvas = ctx.getContext('2d');
    const width = ctx.offsetWidth;
    const height = 200;
    ctx.width = width;
    ctx.height = height;
    
    // Mock data
    const data = [150, 280, 190, 320, 250, 380, 290];
    const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
    const max = Math.max(...data);
    const barWidth = (width - 60) / 7;
    
    // Clear canvas
    canvas.clearRect(0, 0, width, height);
    
    // Draw bars
    data.forEach((value, index) => {
        const barHeight = (value / max) * (height - 40);
        const x = 40 + index * barWidth;
        const y = height - barHeight - 20;
        
        // Gradient
        const gradient = canvas.createLinearGradient(x, y, x, height - 20);
        gradient.addColorStop(0, '#6366f1');
        gradient.addColorStop(1, '#764ba2');
        
        canvas.fillStyle = gradient;
        canvas.beginPath();
        canvas.roundRect(x + 10, y, barWidth - 20, barHeight, 8);
        canvas.fill();
        
        // Day label
        canvas.fillStyle = '#64748b';
        canvas.font = '12px Poppins';
        canvas.textAlign = 'center';
        canvas.fillText(days[index], x + barWidth / 2, height - 5);
    });
}

// ============================================
// SERVICES
// ============================================

function showRoomService() {
    navigateTo('services');
    document.getElementById('roomServicePanel').style.display = 'block';
    showNotification('Room service menu loaded', 'info');
}

function showSpaMenu() {
    showNotification('Spa booking feature coming soon!', 'info');
}

function showRecreation() {
    showNotification('Recreation facilities info coming soon!', 'info');
}

function showConcierge() {
    showNotification('Concierge request submitted', 'success');
}

function showSupport() {
    showNotification('Support chat opening...', 'info');
}

function showProfile() {
    showNotification('Profile page coming soon!', 'info');
}

function showBookings() {
    navigateTo('booking');
}

function showOrders() {
    navigateTo('dashboard');
}

// ============================================
// NOTIFICATIONS
// ============================================

function showNotification(message, type = 'info') {
    const notification = document.createElement('div');
    notification.className = `notification notification-${type}`;
    notification.innerHTML = `
        <i class="fas fa-${type === 'success' ? 'check-circle' : type === 'error' ? 'exclamation-circle' : type === 'warning' ? 'exclamation-triangle' : 'info-circle'}"></i>
        <span>${message}</span>
    `;
    
    notification.style.cssText = `
        position: fixed;
        top: 100px;
        right: 20px;
        background: var(--surface);
        padding: 16px 24px;
        border-radius: var(--radius);
        box-shadow: var(--shadow-xl);
        display: flex;
        align-items: center;
        gap: 12px;
        z-index: 10001;
        animation: slideInRight 0.3s ease;
        border-left: 4px solid var(--${type === 'success' ? 'success' : type === 'error' ? 'danger' : type === 'warning' ? 'accent' : 'info'}-color);
    `;
    
    document.body.appendChild(notification);
    
    setTimeout(() => {
        notification.style.animation = 'slideOutRight 0.3s ease forwards';
        setTimeout(() => notification.remove(), 300);
    }, 3000);
}

// Add notification animations
const style = document.createElement('style');
style.textContent = `
    @keyframes slideInRight {
        from { transform: translateX(400px); opacity: 0; }
        to { transform: translateX(0); opacity: 1; }
    }
    @keyframes slideOutRight {
        from { transform: translateX(0); opacity: 1; }
        to { transform: translateX(400px); opacity: 0; }
    }
`;
document.head.appendChild(style);

// ============================================
// ADMIN DASHBOARD (For Admin Users)
// ============================================

function loadAdminDashboard() {
    const adminHTML = `
        <div class="admin-nav">
            <h2>🏨 Admin Dashboard</h2>
            <button onclick="closeAdminDashboard()">Exit Admin</button>
        </div>
        <div class="admin-stats">
            <div class="admin-stat-card">
                <h3>125</h3>
                <p>Total Guests</p>
            </div>
            <div class="admin-stat-card">
                <h3>89%</h3>
                <p>Occupancy Rate</p>
            </div>
            <div class="admin-stat-card">
                <h3>$45,230</h3>
                <p>Today's Revenue</p>
            </div>
            <div class="admin-stat-card">
                <h3>47</h3>
                <p>Pending Requests</p>
            </div>
        </div>
        <div class="admin-sections">
            <div class="admin-section">
                <h3>Recent Bookings</h3>
                <table class="admin-table">
                    <thead>
                        <tr>
                            <th>Guest</th>
                            <th>Room</th>
                            <th>Check-in</th>
                            <th>Status</th>
                        </tr>
                    </thead>
                    <tbody>
                        <tr>
                            <td>John Smith</td>
                            <td>305</td>
                            <td>2026-04-23</td>
                            <td><span class="status-confirmed">Confirmed</span></td>
                        </tr>
                        <tr>
                            <td>Sarah Johnson</td>
                            <td>201</td>
                            <td>2026-04-24</td>
                            <td><span class="status-pending">Pending</span></td>
                        </tr>
                    </tbody>
                </table>
            </div>
        </div>
    `;
    
    document.getElementById('adminContainer').innerHTML = adminHTML;
    document.getElementById('adminContainer').style.display = 'block';
    document.getElementById('appContainer').style.display = 'none';
}

function closeAdminDashboard() {
    document.getElementById('adminContainer').style.display = 'none';
    document.getElementById('appContainer').style.display = 'block';
}

// ============================================
// UTILITY FUNCTIONS
// ============================================

// Smooth scroll to element
function scrollToElement(elementId) {
    const element = document.getElementById(elementId);
    if (element) {
        element.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
}

// Format currency
function formatCurrency(amount) {
    return new Intl.NumberFormat('en-US', {
        style: 'currency',
        currency: 'USD'
    }).format(amount);
}

// Format date
function formatDate(date) {
    return new Intl.DateTimeFormat('en-US', {
        year: 'numeric',
        month: 'long',
        day: 'numeric'
    }).format(new Date(date));
}

// Debounce function
function debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
        const later = () => {
            clearTimeout(timeout);
            func(...args);
        };
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
    };
}

// ============================================
// KEYBOARD SHORTCUTS
// ============================================

document.addEventListener('keydown', (e) => {
    // ESC to close modals
    if (e.key === 'Escape') {
        closeLoginModal();
        closeSignupModal();
    }
    
    // Ctrl+K for search (future feature)
    if (e.ctrlKey && e.key === 'k') {
        e.preventDefault();
        showNotification('Search feature coming soon!', 'info');
    }
});

// ============================================
// SERVICE WORKER (For PWA - Future)
// ============================================

if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
        // navigator.serviceWorker.register('/sw.js');
    });
}

console.log('🏨 Grand Hotel Application Loaded Successfully!');
