// Dashboard functionality
let currentTab = 'dashboard';
let dashboardData = {};

// Initialize dashboard
document.addEventListener('DOMContentLoaded', () => {
    checkAuth();
    initializeDashboard();
    setupEventListeners();
});

// Check authentication
const checkAuth = () => {
    const token = localStorage.getItem('token');
    const user = localStorage.getItem('user');
    
    if (!token || !user) {
        window.location.href = '/';
        return;
    }
    
    const userData = JSON.parse(user);
    document.getElementById('userWelcome').textContent = `Welcome, ${userData.firstName}`;
};

// Setup event listeners
const setupEventListeners = () => {
    // Tab navigation
    document.querySelectorAll('[data-tab]').forEach(tab => {
        tab.addEventListener('click', (e) => {
            e.preventDefault();
            const tabName = e.target.getAttribute('data-tab');
            loadTab(tabName);
        });
    });
    
    // Logout button
    const logoutBtn = document.querySelector('.logout-btn');
    if (logoutBtn) {
        logoutBtn.addEventListener('click', logout);
    }
};

// Load tab content
const loadTab = (tabName) => {
    // Update active tab
    document.querySelectorAll('.nav-link').forEach(link => {
        link.classList.remove('active');
    });
    document.querySelector(`[data-tab="${tabName}"]`).classList.add('active');
    
    // Hide all tab contents
    document.querySelectorAll('.tab-content').forEach(content => {
        content.classList.remove('active');
    });
    
    // Show selected tab content
    const targetContent = document.getElementById(`${tabName}-content`);
    if (targetContent) {
        targetContent.classList.add('active');
    }
    
    currentTab = tabName;
    
    // Load tab-specific data
    switch (tabName) {
        case 'dashboard':
            loadDashboardData();
            break;
        case 'bookings':
            loadBookings();
            break;
        case 'rooms':
            loadRooms();
            break;
        case 'guests':
            loadGuests();
            break;
        case 'payments':
            loadPayments();
            break;
        case 'reports':
            loadReports();
            break;
    }
};

// Initialize dashboard
const initializeDashboard = () => {
    loadDashboardData();
};

// Utility: format date or fallback to today's date
const formatDateOrToday = (value) => {
    const d = new Date(value);
    if (isNaN(d.getTime())) {
        const today = new Date();
        return today.toLocaleDateString();
    }
    return d.toLocaleDateString();
};

// Load dashboard data
const loadDashboardData = async () => {
    try {
        // Load bookings from localStorage
        const bookings = JSON.parse(localStorage.getItem('bookings') || '[]');
        console.log('Loaded bookings from localStorage:', bookings);
        
        // Update stats cards with local data
        updateStatsCards(bookings);
        
        // Load recent bookings
        loadRecentBookings(bookings);
        
    } catch (error) {
        console.error('Error loading dashboard data:', error);
        // Fallback to demo data
        loadDemoDashboardData();
    }
};

// Load demo dashboard data
const loadDemoDashboardData = () => {
    const bookings = JSON.parse(localStorage.getItem('bookings') || '[]');
    updateStatsCards(bookings);
    loadRecentBookings(bookings);
};

// Update stats cards
const updateStatsCards = (bookings = []) => {
    console.log('Updating stats cards with bookings:', bookings);
    
    // Calculate stats from bookings
    const totalBookings = bookings.length;
    const totalRevenue = bookings.reduce((sum, booking) => sum + (booking.total || 0), 0);
    const uniqueHotels = [...new Set(bookings.map(booking => booking.hotelName))];
    
    // Update the stats cards
    const totalBookingsElement = document.getElementById('totalBookings');
    const availableRoomsElement = document.getElementById('availableRooms');
    const totalRevenueElement = document.getElementById('totalRevenue');
    const occupancyRateElement = document.getElementById('occupancyRate');
    
    if (totalBookingsElement) {
        totalBookingsElement.textContent = totalBookings;
    }
    
    if (availableRoomsElement) {
        availableRoomsElement.textContent = uniqueHotels.length; // Show number of hotels booked
    }
    
    if (totalRevenueElement) {
        totalRevenueElement.textContent = `₹${totalRevenue.toLocaleString('en-IN')}`;
    }
    
    if (occupancyRateElement) {
        // Calculate occupancy rate based on bookings vs available hotels (16 hotels in our demo)
        const totalAvailableHotels = 16;
        const occupancyRate = totalAvailableHotels > 0 ? Math.round((uniqueHotels.length / totalAvailableHotels) * 100) : 0;
        occupancyRateElement.textContent = `${occupancyRate}%`;
    }
};

// Load recent bookings
const loadRecentBookings = (bookings = []) => {
    const tbody = document.querySelector('#recentBookingsTable tbody');
    if (!tbody) return;
    
    tbody.innerHTML = '';
    
    // Sort bookings by creation date (most recent first) and take first 5
    const recentBookings = bookings
        .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
        .slice(0, 5);
    
    if (recentBookings && recentBookings.length > 0) {
        recentBookings.forEach(booking => {
            const row = document.createElement('tr');
            row.innerHTML = `
                <td>#${booking.bookingId}</td>
                <td>${booking.hotelName}</td>
                <td>${booking.rooms} room${booking.rooms > 1 ? 's' : ''}</td>
                <td>${formatDateOrToday(booking.checkIn)}</td>
                <td><span class="badge bg-${getStatusColor(booking.status)}">${booking.status}</span></td>
            `;
            tbody.appendChild(row);
        });
    } else {
        tbody.innerHTML = '<tr><td colspan="5" class="text-center">No recent bookings</td></tr>';
    }
};

// Load bookings
const loadBookings = async () => {
    try {
        // Load bookings from localStorage
        const bookings = JSON.parse(localStorage.getItem('bookings') || '[]');
        console.log('Loading bookings from localStorage:', bookings);
        
        const tbody = document.querySelector('#bookingsTable tbody');
        if (!tbody) return;
        
        tbody.innerHTML = '';
        
        if (bookings && bookings.length > 0) {
            bookings.forEach(booking => {
                const row = document.createElement('tr');
                row.innerHTML = `
                    <td>#${booking.bookingId}</td>
                    <td>${booking.hotelName}</td>
                    <td>${booking.rooms} room${booking.rooms > 1 ? 's' : ''}</td>
                    <td>${formatDateOrToday(booking.checkIn)}</td>
                    <td>${formatDateOrToday(booking.checkOut)}</td>
                    <td>₹${(booking.total || 0).toLocaleString('en-IN')}</td>
                    <td><span class="badge bg-${getStatusColor(booking.status)}">${booking.status}</span></td>
                    <td>
                        <button class="btn btn-sm btn-primary" onclick="viewBooking('${booking.bookingId}')">
                            <i class="fas fa-eye"></i>
                        </button>
                        <button class="btn btn-sm btn-info" onclick="printBooking('${booking.bookingId}')">
                            <i class="fas fa-print"></i>
                        </button>
                    </td>
                `;
                tbody.appendChild(row);
            });
        } else {
            tbody.innerHTML = '<tr><td colspan="8" class="text-center">No bookings found</td></tr>';
        }
        
    } catch (error) {
        console.error('Error loading bookings:', error);
        HotelAPI.showAlert('Error', 'Failed to load bookings', 'error');
    }
};

// Load rooms
const loadRooms = async () => {
    try {
        const response = await HotelAPI.apiRequest('/rooms');
        const rooms = response.data;
        
        const roomsGrid = document.getElementById('roomsGrid');
        if (!roomsGrid) return;
        
        roomsGrid.innerHTML = '';
        
        if (rooms && rooms.length > 0) {
            rooms.forEach(room => {
                const roomCard = document.createElement('div');
                roomCard.className = 'col-md-4 mb-4';
                roomCard.innerHTML = `
                    <div class="card h-100">
                        <div class="card-body">
                            <h5 class="card-title">Room ${room.roomNumber}</h5>
                            <p class="card-text">
                                <strong>Type:</strong> ${room.roomType}<br>
                                <strong>Floor:</strong> ${room.floor}<br>
                                <strong>Capacity:</strong> ${room.capacity}<br>
                                <strong>Price:</strong> $${room.pricePerNight}/night
                            </p>
                            <div class="d-flex justify-content-between align-items-center">
                                <span class="badge bg-${getRoomStatusColor(room.status)}">${room.status}</span>
                                <div>
                                    <button class="btn btn-sm btn-primary" onclick="editRoom('${room._id}')">
                                        <i class="fas fa-edit"></i>
                                    </button>
                                    <button class="btn btn-sm btn-danger" onclick="deleteRoom('${room._id}')">
                                        <i class="fas fa-trash"></i>
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>
                `;
                roomsGrid.appendChild(roomCard);
            });
        } else {
            roomsGrid.innerHTML = '<div class="col-12 text-center">No rooms found</div>';
        }
        
    } catch (error) {
        console.error('Error loading rooms:', error);
        HotelAPI.showAlert('Error', 'Failed to load rooms', 'error');
    }
};

// Load guests
const loadGuests = async () => {
    console.log('Loading guests...');
};

// Load payments
const loadPayments = async () => {
    try {
        const token = localStorage.getItem('token');
        // Load user's payments
        const res = await fetch('/api/payments/user/my-payments', { headers: { Authorization: `Bearer ${token}` } });
        const { data: payments = [] } = await res.json();

        const tbody = document.querySelector('#paymentsTable tbody');
        if (tbody) {
            tbody.innerHTML = '';
            if (payments.length === 0) {
                tbody.innerHTML = '<tr><td colspan="6" class="text-center">No payments found</td></tr>';
            } else {
                payments.forEach(p => {
                    const tr = document.createElement('tr');
                    tr.innerHTML = `
                        <td>${p.paymentId || '-'}</td>
                        <td>${p.booking?.bookingNumber || '-'}</td>
                        <td>₹${(p.amount||0).toLocaleString('en-IN')}</td>
                        <td>${p.paymentMethod}</td>
                        <td><span class="badge bg-${getPaymentStatusColor(p.paymentStatus)}">${p.paymentStatus}</span></td>
                        <td>${new Date(p.paymentDate).toLocaleString()}</td>
                    `;
                    tbody.appendChild(tr);
                });
            }
        }

        // Load overview stats
        const statsRes = await fetch('/api/payments/stats/overview', { headers: { Authorization: `Bearer ${token}` } });
        const statsJson = await statsRes.json();
        const stats = statsJson.data || {};
        const totalEl = document.getElementById('paymentsTotalRevenue');
        const monthEl = document.getElementById('paymentsMonthlyRevenue');
        const byMethodEl = document.getElementById('paymentsByMethod');
        if (totalEl) totalEl.textContent = `₹${(stats.totalRevenue||0).toLocaleString('en-IN')}`;
        if (monthEl) monthEl.textContent = `₹${(stats.monthlyRevenue||0).toLocaleString('en-IN')}`;
        if (byMethodEl) {
            byMethodEl.innerHTML = '';
            (stats.paymentMethodStats||[]).forEach(m => {
                const li = document.createElement('li');
                li.textContent = `${m._id}: ${m.count} (₹${(m.total||0).toLocaleString('en-IN')})`;
                byMethodEl.appendChild(li);
            });
        }
    } catch (e) {
        console.error('Error loading payments', e);
    }
};

const getPaymentStatusColor = (status) => {
    const colors = { pending: 'warning', processing: 'info', completed: 'success', failed: 'danger', cancelled: 'secondary', refunded: 'primary' };
    return colors[status] || 'secondary';
}

// Load reports
const loadReports = async () => {
    console.log('Loading reports...');
};

// Create new booking
const createBooking = async () => {
    try {
        const bookingData = {
            room: document.getElementById('roomSelect').value,
            checkIn: document.getElementById('checkIn').value,
            checkOut: document.getElementById('checkOut').value,
            numberOfGuests: {
                adults: parseInt(document.getElementById('adults').value),
                children: parseInt(document.getElementById('children').value),
                infants: parseInt(document.getElementById('infants').value)
            },
            specialRequests: document.getElementById('specialRequests').value
        };
        
        const response = await HotelAPI.apiRequest('/bookings', {
            method: 'POST',
            body: JSON.stringify(bookingData)
        });
        
        HotelAPI.showAlert('Success', 'Booking created successfully!', 'success');
        
        // Close modal
        const modal = bootstrap.Modal.getInstance(document.getElementById('newBookingModal'));
        modal.hide();
        
        // Clear form
        document.getElementById('newBookingForm').reset();
        
        // Reload bookings if on bookings tab
        if (currentTab === 'bookings') {
            loadBookings();
        }
        
    } catch (error) {
        console.error('Error creating booking:', error);
        HotelAPI.showAlert('Error', error.message, 'error');
    }
};

// Helper functions
const getStatusColor = (status) => {
    const colors = {
        'pending': 'warning',
        'confirmed': 'primary',
        'checked_in': 'success',
        'checked_out': 'info',
        'cancelled': 'danger',
        'no_show': 'secondary'
    };
    return colors[status] || 'secondary';
};

const getRoomStatusColor = (status) => {
    const colors = {
        'available': 'success',
        'occupied': 'danger',
        'maintenance': 'warning',
        'cleaning': 'info',
        'reserved': 'primary'
    };
    return colors[status] || 'secondary';
};

// Booking actions
const viewBooking = (bookingId) => {
    console.log('View booking:', bookingId);
    
    // Find booking in localStorage
    const bookings = JSON.parse(localStorage.getItem('bookings') || '[]');
    const booking = bookings.find(b => b.bookingId === bookingId);
    
    if (booking) {
        // Show booking details in an alert for now
        const details = `
Booking ID: #${booking.bookingId}
Hotel: ${booking.hotelName}
Location: ${booking.hotelLocation}
Check-in: ${booking.checkIn} at ${booking.checkInTime}
Check-out: ${booking.checkOut} at ${booking.checkOutTime}
Guests: ${booking.adults} adults, ${booking.children} children
Rooms: ${booking.rooms}
Total: ₹${(booking.total || 0).toLocaleString('en-IN')}
Status: ${booking.status}
Special Requests: ${booking.specialRequests || 'None'}
        `;
        
        HotelAPI.showAlert('Booking Details', details, 'info');
    } else {
        HotelAPI.showAlert('Error', 'Booking not found', 'error');
    }
};

const printBooking = (bookingId) => {
    console.log('Print booking:', bookingId);
    
    // Find booking in localStorage
    const bookings = JSON.parse(localStorage.getItem('bookings') || '[]');
    const booking = bookings.find(b => b.bookingId === bookingId);
    
    if (booking) {
        // Create print-friendly content
        const printContent = `
            <html>
                <head>
                    <title>Booking Confirmation - #${booking.bookingId}</title>
                    <style>
                        body { font-family: Arial, sans-serif; margin: 20px; }
                        .header { text-align: center; margin-bottom: 30px; }
                        .booking-details { background: #f8f9fa; padding: 20px; border-radius: 8px; margin-bottom: 20px; }
                        .detail-row { margin-bottom: 10px; }
                        .label { font-weight: bold; }
                    </style>
                </head>
                <body>
                    <div class="header">
                        <h1>Hotel Booking Confirmation</h1>
                        <h2>Booking ID: #${booking.bookingId}</h2>
                    </div>
                    
                    <div class="booking-details">
                        <div class="detail-row"><span class="label">Hotel:</span> ${booking.hotelName}</div>
                        <div class="detail-row"><span class="label">Location:</span> ${booking.hotelLocation}</div>
                        <div class="detail-row"><span class="label">Check-in:</span> ${booking.checkIn} at ${booking.checkInTime}</div>
                        <div class="detail-row"><span class="label">Check-out:</span> ${booking.checkOut} at ${booking.checkOutTime}</div>
                        <div class="detail-row"><span class="label">Guests:</span> ${booking.adults} adults, ${booking.children} children</div>
                        <div class="detail-row"><span class="label">Rooms:</span> ${booking.rooms}</div>
                        <div class="detail-row"><span class="label">Total Amount:</span> ₹${(booking.total || 0).toLocaleString('en-IN')}</div>
                        <div class="detail-row"><span class="label">Status:</span> ${booking.status}</div>
                        <div class="detail-row"><span class="label">Special Requests:</span> ${booking.specialRequests || 'None'}</div>
                    </div>
                    
                    <p>Thank you for choosing our hotel!</p>
                </body>
            </html>
        `;
        
        const printWindow = window.open('', '_blank');
        printWindow.document.write(printContent);
        printWindow.document.close();
        printWindow.print();
    } else {
        HotelAPI.showAlert('Error', 'Booking not found', 'error');
    }
};

const checkIn = async (bookingId) => {
    try {
        await HotelAPI.apiRequest(`/bookings/${bookingId}/checkin`, {
            method: 'PUT'
        });
        
        HotelAPI.showAlert('Success', 'Guest checked in successfully!', 'success');
        loadBookings();
        
    } catch (error) {
        console.error('Error checking in:', error);
        HotelAPI.showAlert('Error', error.message, 'error');
    }
};

const checkOut = async (bookingId) => {
    try {
        await HotelAPI.apiRequest(`/bookings/${bookingId}/checkout`, {
            method: 'PUT'
        });
        
        HotelAPI.showAlert('Success', 'Guest checked out successfully!', 'success');
        loadBookings();
        
    } catch (error) {
        console.error('Error checking out:', error);
        HotelAPI.showAlert('Error', error.message, 'error');
    }
};

// Room actions
const editRoom = (roomId) => {
    console.log('Edit room:', roomId);
};

const deleteRoom = async (roomId) => {
    if (confirm('Are you sure you want to delete this room?')) {
        try {
            await HotelAPI.apiRequest(`/rooms/${roomId}`, {
                method: 'DELETE'
            });
            
            HotelAPI.showAlert('Success', 'Room deleted successfully!', 'success');
            loadRooms();
            
        } catch (error) {
            console.error('Error deleting room:', error);
            HotelAPI.showAlert('Error', error.message, 'error');
        }
    }
};

// Load available rooms for booking modal
const loadAvailableRooms = async () => {
    try {
        const response = await HotelAPI.apiRequest('/rooms');
        const rooms = response.data;
        
        const roomSelect = document.getElementById('roomSelect');
        if (!roomSelect) return;
        
        roomSelect.innerHTML = '<option value="">Select Room</option>';
        
        rooms.forEach(room => {
            if (room.status === 'available') {
                const option = document.createElement('option');
                option.value = room._id;
                option.textContent = `Room ${room.roomNumber} - ${room.roomType} ($${room.pricePerNight}/night)`;
                roomSelect.appendChild(option);
            }
        });
        
    } catch (error) {
        console.error('Error loading rooms:', error);
    }
};

// Load rooms when booking modal is shown
document.addEventListener('DOMContentLoaded', () => {
    const bookingModal = document.getElementById('newBookingModal');
    if (bookingModal) {
        bookingModal.addEventListener('show.bs.modal', loadAvailableRooms);
    }
});

