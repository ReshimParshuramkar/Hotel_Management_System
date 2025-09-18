// Simple Hotels Page JavaScript

// Demo hotels data with prices in Indian Rupees
const hotels = [
    {
        id: 1,
        name: "Grand Palace Hotel",
        location: "New York, USA",
        rating: 4.8,
        price: 24900,
        image: "https://images.unsplash.com/photo-1566073771259-6a8506099945?w=500&h=300&fit=crop",
        amenities: ["WiFi", "Pool", "Spa", "Restaurant", "Gym"],
        description: "Luxury hotel in the heart of Manhattan with stunning city views.",
        guestCount: 1247,
        checkInTime: "3:00 PM",
        checkOutTime: "11:00 AM"
    },
    {
        id: 2,
        name: "Oceanview Resort",
        location: "Miami, USA",
        rating: 4.6,
        price: 16500,
        image: "https://images.unsplash.com/photo-1571896349842-33c89424de2d?w=500&h=300&fit=crop",
        amenities: ["Beach Access", "Pool", "Restaurant", "Bar", "WiFi"],
        description: "Beachfront resort with direct access to pristine beaches.",
        guestCount: 892,
        checkInTime: "4:00 PM",
        checkOutTime: "12:00 PM"
    },
    {
        id: 3,
        name: "Mountain Lodge",
        location: "Aspen, USA",
        rating: 4.9,
        price: 33200,
        image: "https://images.unsplash.com/photo-1520250497591-112f2f40a3f4?w=500&h=300&fit=crop",
        amenities: ["Ski Access", "Fireplace", "Restaurant", "Spa", "WiFi"],
        description: "Cozy mountain lodge perfect for winter getaways.",
        guestCount: 1563,
        checkInTime: "3:30 PM",
        checkOutTime: "11:30 AM"
    },
    {
        id: 4,
        name: "Urban Boutique Hotel",
        location: "San Francisco, USA",
        rating: 4.5,
        price: 20700,
        image: "https://images.unsplash.com/photo-1551882547-ff40c63fe5fa?w=500&h=300&fit=crop",
        amenities: ["WiFi", "Restaurant", "Bar", "Gym", "Concierge"],
        description: "Modern boutique hotel in the vibrant SOMA district.",
        guestCount: 734,
        checkInTime: "2:00 PM",
        checkOutTime: "10:00 AM"
    },
    {
        id: 5,
        name: "Historic Inn",
        location: "Boston, USA",
        rating: 4.7,
        price: 14900,
        image: "https://images.unsplash.com/photo-1578662996442-48f60103fc96?w=500&h=300&fit=crop",
        amenities: ["Historic Charm", "WiFi", "Restaurant", "Library", "Garden"],
        description: "Charming historic inn with traditional New England hospitality.",
        guestCount: 445,
        checkInTime: "3:00 PM",
        checkOutTime: "11:00 AM"
    },
    {
        id: 6,
        name: "Desert Oasis Resort",
        location: "Las Vegas, USA",
        rating: 4.4,
        price: 13200,
        image: "https://images.unsplash.com/photo-1571003123894-1f0594d2b5d9?w=500&h=300&fit=crop",
        amenities: ["Casino", "Pool", "Spa", "Restaurants", "Entertainment"],
        description: "Luxury resort with world-class entertainment and dining.",
        guestCount: 2108,
        checkInTime: "4:00 PM",
        checkOutTime: "12:00 PM"
    },
    {
        id: 7,
        name: "Royal Garden Hotel",
        location: "London, UK",
        rating: 4.9,
        price: 35400,
        image: "https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?w=500&h=300&fit=crop",
        amenities: ["WiFi", "Spa", "Restaurant", "Bar", "Concierge", "Garden"],
        description: "Elegant 5-star hotel in the heart of London with beautiful garden views.",
        guestCount: 1876,
        checkInTime: "3:00 PM",
        checkOutTime: "11:00 AM"
    },
    {
        id: 8,
        name: "Tropical Paradise Resort",
        location: "Bali, Indonesia",
        rating: 4.8,
        price: 15700,
        image: "https://images.unsplash.com/photo-1573843981267-be1999ff37cd?w=500&h=300&fit=crop",
        amenities: ["Beach Access", "Pool", "Spa", "Restaurant", "WiFi", "Yoga Studio"],
        description: "Stunning beachfront resort with traditional Balinese architecture.",
        guestCount: 1342,
        checkInTime: "2:00 PM",
        checkOutTime: "12:00 PM"
    },
    {
        id: 9,
        name: "Alpine Chalet",
        location: "Switzerland",
        rating: 4.7,
        price: 43300,
        image: "https://images.unsplash.com/photo-1551882547-ff40c63fe5fa?w=500&h=300&fit=crop",
        amenities: ["Ski Access", "Fireplace", "Restaurant", "Spa", "WiFi", "Hot Tub"],
        description: "Luxurious mountain chalet with panoramic Alpine views and world-class skiing.",
        guestCount: 623,
        checkInTime: "4:00 PM",
        checkOutTime: "11:00 AM"
    },
    {
        id: 10,
        name: "Seaside Villa Resort",
        location: "Santorini, Greece",
        rating: 4.9,
        price: 31600,
        image: "https://images.unsplash.com/photo-1571896349842-33c89424de2d?w=500&h=300&fit=crop",
        amenities: ["Sea View", "Pool", "Restaurant", "Spa", "WiFi", "Terrace"],
        description: "Breathtaking cliffside resort with stunning Aegean Sea views and white-washed architecture.",
        guestCount: 987,
        checkInTime: "3:30 PM",
        checkOutTime: "11:30 AM"
    },
    {
        id: 11,
        name: "Modern Business Hotel",
        location: "Tokyo, Japan",
        rating: 4.6,
        price: 26600,
        image: "https://images.unsplash.com/photo-1566073771259-6a8506099945?w=500&h=300&fit=crop",
        amenities: ["WiFi", "Business Center", "Restaurant", "Gym", "Concierge", "Meeting Rooms"],
        description: "Contemporary business hotel in Tokyo's financial district with modern amenities.",
        guestCount: 1456,
        checkInTime: "2:00 PM",
        checkOutTime: "10:00 AM"
    },
    {
        id: 12,
        name: "Safari Lodge",
        location: "Kenya, Africa",
        rating: 4.8,
        price: 54100,
        image: "https://images.unsplash.com/photo-1520250497591-112f2f40a3f4?w=500&h=300&fit=crop",
        amenities: ["Safari Tours", "Pool", "Restaurant", "Spa", "WiFi", "Game Drives"],
        description: "Exclusive safari lodge offering unforgettable wildlife experiences in the heart of Africa.",
        guestCount: 234,
        checkInTime: "1:00 PM",
        checkOutTime: "10:00 AM"
    },
    {
        id: 13,
        name: "Castle Heritage Hotel",
        location: "Edinburgh, Scotland",
        rating: 4.7,
        price: 24500,
        image: "https://images.unsplash.com/photo-1578662996442-48f60103fc96?w=500&h=300&fit=crop",
        amenities: ["Historic Charm", "WiFi", "Restaurant", "Bar", "Library", "Garden"],
        description: "Magnificent castle hotel with centuries of history and traditional Scottish hospitality.",
        guestCount: 567,
        checkInTime: "3:00 PM",
        checkOutTime: "11:00 AM"
    },
    {
        id: 14,
        name: "Desert Luxury Resort",
        location: "Dubai, UAE",
        rating: 4.9,
        price: 62400,
        image: "https://images.unsplash.com/photo-1571003123894-1f0594d2b5d9?w=500&h=300&fit=crop",
        amenities: ["Private Beach", "Pool", "Spa", "Restaurants", "Entertainment", "Shopping"],
        description: "Ultra-luxurious resort in Dubai with world-class facilities and stunning desert views.",
        guestCount: 1890,
        checkInTime: "3:00 PM",
        checkOutTime: "12:00 PM"
    },
    {
        id: 15,
        name: "Coastal Retreat",
        location: "Sydney, Australia",
        rating: 4.5,
        price: 22900,
        image: "https://images.unsplash.com/photo-1571896349842-33c89424de2d?w=500&h=300&fit=crop",
        amenities: ["Harbor View", "Pool", "Restaurant", "Spa", "WiFi", "Beach Access"],
        description: "Stunning coastal hotel with panoramic views of Sydney Harbor and the Opera House.",
        guestCount: 1123,
        checkInTime: "2:00 PM",
        checkOutTime: "11:00 AM"
    },
    {
        id: 16,
        name: "Rainforest Eco Lodge",
        location: "Costa Rica",
        rating: 4.6,
        price: 16200,
        image: "https://images.unsplash.com/photo-1520250497591-112f2f40a3f4?w=500&h=300&fit=crop",
        amenities: ["Nature Tours", "Pool", "Restaurant", "Spa", "WiFi", "Wildlife Viewing"],
        description: "Sustainable eco-lodge nestled in the heart of Costa Rica's pristine rainforest.",
        guestCount: 445,
        checkInTime: "2:30 PM",
        checkOutTime: "11:30 AM"
    }
];

// Simple functions
function showAlert(title, message, type = 'success') {
    console.log('showAlert called with:', { title, type, swalAvailable: typeof Swal !== 'undefined' });
    
    if (typeof Swal !== 'undefined') {
        Swal.fire({
            title: title,
            html: message,
            icon: type,
            confirmButtonText: 'OK',
            confirmButtonColor: '#007bff',
            width: '500px',
            customClass: {
                popup: 'swal2-popup-custom'
            }
        });
    } else {
        console.warn('SweetAlert2 not available, using fallback alert');
        alert(`${title}: ${message}`);
    }
}

// Format price in Indian Rupees
function formatPrice(price) {
    return `₹${price.toLocaleString('en-IN')}`;
}

// Test function to verify booking success notification
function testBookingSuccess() {
    const testMessage = `
        <div style="text-align: left; line-height: 1.6; font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;">
            <div style="text-align: center; margin-bottom: 20px;">
                <div style="font-size: 48px; margin-bottom: 10px;">🎉</div>
                <h3 style="color: #28a745; margin: 0; font-weight: 600;">Test Booking Successful!</h3>
            </div>
            <div style="background: #f8f9fa; padding: 15px; border-radius: 8px; margin-bottom: 15px;">
                <p style="margin: 5px 0;"><strong>🏨 Hotel:</strong> Test Hotel</p>
                <p style="margin: 5px 0;"><strong>📅 Check-in:</strong> 2024-01-15 at 3:00 PM</p>
                <p style="margin: 5px 0;"><strong>📅 Check-out:</strong> 2024-01-17 at 11:00 AM</p>
                <p style="margin: 5px 0;"><strong>👥 Guests:</strong> 2 adults, 0 children</p>
                <p style="margin: 5px 0;"><strong>🛏️ Rooms:</strong> 1</p>
                <p style="margin: 5px 0;"><strong>💰 Total Amount:</strong> <span style="color: #28a745; font-weight: bold;">₹25,000</span></p>
                <p style="margin: 5px 0;"><strong>🆔 Booking ID:</strong> <code style="background: #e9ecef; padding: 2px 6px; border-radius: 4px;">#TEST123</code></p>
            </div>
            <p style="color: #6c757d; font-size: 14px; text-align: center; margin: 0;">
                📧 You will receive a confirmation email shortly.<br>
                Thank you for choosing our hotel! 🙏
            </p>
        </div>
    `;
    
    showAlert('Test Booking Confirmed!', testMessage, 'success');
}

function logout() {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    window.location.href = 'index.html';
}

function setViewMode(mode) {
    console.log('Setting view mode to:', mode);
    
    // Update button states
    const gridBtn = document.getElementById('gridViewBtn');
    const listBtn = document.getElementById('listViewBtn');
    
    if (gridBtn && listBtn) {
        gridBtn.classList.toggle('active', mode === 'grid');
        listBtn.classList.toggle('active', mode === 'list');
    }
    
    // Re-render hotels with new view mode
    loadHotels();
}

function searchHotels() {
    const location = document.getElementById('locationSearch')?.value.toLowerCase() || '';
    const checkIn = document.getElementById('checkInDate')?.value || '';
    const checkOut = document.getElementById('checkOutDate')?.value || '';
    
    console.log('Searching hotels with:', { location, checkIn, checkOut });
    
    // Filter hotels based on search criteria
    const filteredHotels = hotels.filter(hotel => {
        const matchesLocation = !location || 
            hotel.name.toLowerCase().includes(location) ||
            hotel.location.toLowerCase().includes(location);
        
        return matchesLocation;
    });
    
    // Display filtered results
    displayHotels(filteredHotels);
    
    // Show search results message
    if (filteredHotels.length > 0) {
        showAlert('Search Results', `Found ${filteredHotels.length} hotels matching your criteria.`, 'success');
    } else {
        showAlert('No Results', 'No hotels found matching your search criteria.', 'info');
    }
}

function filterHotels() {
    const priceFilter = document.getElementById('priceFilter')?.value || '';
    const ratingFilter = document.getElementById('ratingFilter')?.value || '';
    const amenityFilter = document.getElementById('amenityFilter')?.value || '';
    
    console.log('Filtering hotels with:', { priceFilter, ratingFilter, amenityFilter });
    
    const filteredHotels = hotels.filter(hotel => {
        let matches = true;
        
        // Price filter
        if (priceFilter) {
            const [min, max] = priceFilter.split('-').map(p => p === '+' ? Infinity : parseInt(p));
            matches = matches && hotel.price >= min && (max === undefined || hotel.price <= max);
        }
        
        // Rating filter
        if (ratingFilter) {
            const minRating = parseFloat(ratingFilter.replace('+', ''));
            matches = matches && hotel.rating >= minRating;
        }
        
        // Amenity filter
        if (amenityFilter) {
            matches = matches && hotel.amenities.some(amenity => 
                amenity.toLowerCase().includes(amenityFilter.toLowerCase())
            );
        }
        
        return matches;
    });
    
    // Display filtered results
    displayHotels(filteredHotels);
}

function displayHotels(hotelsToDisplay) {
    const hotelsGrid = document.getElementById('hotelsGrid');
    const noResults = document.getElementById('noResults');
    
    if (!hotelsGrid) return;
    
    if (hotelsToDisplay.length === 0) {
        hotelsGrid.innerHTML = '';
        if (noResults) {
            noResults.style.display = 'block';
        }
        return;
    }
    
    if (noResults) {
        noResults.style.display = 'none';
    }
    
    // Clear existing content
    hotelsGrid.innerHTML = '';
    
    // Add hotels
    hotelsToDisplay.forEach((hotel, index) => {
        const hotelCard = createHotelCard(hotel);
        hotelsGrid.insertAdjacentHTML('beforeend', hotelCard);
    });
    
    console.log(`Displayed ${hotelsToDisplay.length} hotels`);
}

function openBookingModal(hotelId) {
    console.log('Opening booking modal for hotel:', hotelId);
    
    const hotel = hotels.find(h => h.id === hotelId);
    if (!hotel) {
        showAlert('Error', 'Hotel not found!', 'error');
        return;
    }
    
    // Update modal content
    const modalTitle = document.getElementById('bookingHotelName');
    const hotelIdInput = document.getElementById('bookingHotelId');
    const priceElement = document.getElementById('bookingPrice');
    
    if (modalTitle) modalTitle.textContent = hotel.name;
    if (hotelIdInput) hotelIdInput.value = hotel.id;
    if (priceElement) priceElement.textContent = formatPrice(hotel.price);
    
    // Set default dates
    const today = new Date();
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);
    
    const checkInInput = document.getElementById('bookingCheckIn');
    const checkOutInput = document.getElementById('bookingCheckOut');
    const checkInTimeInput = document.getElementById('bookingCheckInTime');
    const checkOutTimeInput = document.getElementById('bookingCheckOutTime');
    
    if (checkInInput) {
        checkInInput.value = today.toISOString().split('T')[0];
        checkInInput.min = today.toISOString().split('T')[0];
    }
    
    if (checkOutInput) {
        checkOutInput.value = tomorrow.toISOString().split('T')[0];
        checkOutInput.min = tomorrow.toISOString().split('T')[0];
    }
    
    // Set default times based on hotel's check-in/out times
    if (checkInTimeInput) {
        const checkInTime = convertTimeTo24Hour(hotel.checkInTime);
        checkInTimeInput.value = checkInTime;
    }
    
    if (checkOutTimeInput) {
        const checkOutTime = convertTimeTo24Hour(hotel.checkOutTime);
        checkOutTimeInput.value = checkOutTime;
    }
    
    // Update booking summary
    updateBookingSummary();
    
    // Show modal
    const modal = new bootstrap.Modal(document.getElementById('bookingModal'));
    modal.show();
}

// Convert 12-hour time to 24-hour format
function convertTimeTo24Hour(time12h) {
    const [time, modifier] = time12h.split(' ');
    let [hours, minutes] = time.split(':');
    
    if (hours === '12') {
        hours = '00';
    }
    
    if (modifier === 'PM') {
        hours = parseInt(hours, 10) + 12;
    }
    
    return `${hours.toString().padStart(2, '0')}:${minutes}`;
}

// Update booking summary
function updateBookingSummary() {
    const checkInInput = document.getElementById('bookingCheckIn');
    const checkOutInput = document.getElementById('bookingCheckOut');
    const priceElement = document.getElementById('bookingPrice');
    const nightsElement = document.getElementById('bookingNights');
    const totalElement = document.getElementById('bookingTotal');
    
    if (!checkInInput || !checkOutInput || !priceElement) return;
    
    const checkIn = new Date(checkInInput.value);
    const checkOut = new Date(checkOutInput.value);
    const price = parseInt(priceElement.textContent.replace(/[₹,]/g, ''));
    
    if (checkIn && checkOut && checkOut > checkIn) {
        const nights = Math.ceil((checkOut - checkIn) / (1000 * 60 * 60 * 24));
        const total = nights * price;
        
        if (nightsElement) nightsElement.textContent = nights;
        if (totalElement) totalElement.textContent = formatPrice(total);
    }
}

// Handle booking form submission
function handleBooking(event) {
    event.preventDefault();
    
    const form = event.target;
    const submitBtn = form.querySelector('button[type="submit"]');
    const originalText = submitBtn.innerHTML;
    
    // Show loading state
    submitBtn.innerHTML = '<span class="loading"></span> Processing...';
    submitBtn.disabled = true;
    
    // Simulate booking process
    setTimeout(() => {
        const formData = new FormData(form);
        const roomsRequested = parseInt(formData.get('bookingRooms')) || 1;
        const hotelIdVal = formData.get('bookingHotelId');
        // Limit of rooms per hotel (demo: 5 rooms total)
        const limitKey = 'rooms_limit_'+hotelIdVal;
        const usedKey = 'rooms_used_'+hotelIdVal;
        const totalLimit = parseInt(localStorage.getItem(limitKey) || '5');
        const used = parseInt(localStorage.getItem(usedKey) || '0');
        if (used + roomsRequested > totalLimit) {
            showAlert('Unavailable', 'Selected number of rooms exceeds availability for this hotel.', 'error');
            submitBtn.innerHTML = originalText; submitBtn.disabled = false; return;
        }
        const bookingData = {
            hotelId: formData.get('bookingHotelId'),
            checkIn: formData.get('bookingCheckIn'),
            checkOut: formData.get('bookingCheckOut'),
            checkInTime: formData.get('bookingCheckInTime'),
            checkOutTime: formData.get('bookingCheckOutTime'),
            adults: formData.get('bookingAdults'),
            children: formData.get('bookingChildren'),
            rooms: formData.get('bookingRooms'),
            specialRequests: formData.get('bookingSpecialRequests'),
            total: parseInt(document.getElementById('bookingTotal').textContent.replace('$', ''))
        };
        
        // Store booking in localStorage
        const bookings = JSON.parse(localStorage.getItem('bookings') || '[]');
        const newBooking = {
            id: Date.now(),
            ...bookingData,
            createdAt: new Date().toISOString(),
            status: 'confirmed',
            hotelName: hotels.find(h => h.id == bookingData.hotelId)?.name || 'Unknown Hotel'
        };
        
        bookings.push(newBooking);
        localStorage.setItem('bookings', JSON.stringify(bookings));
        
        // Redirect to payment page with summary
        // increment used rooms and set unavailable if limit reached
        const newUsed = used + roomsRequested;
        localStorage.setItem(usedKey, String(newUsed));
        if (newUsed >= totalLimit) {
            localStorage.setItem('unavailable_'+newBooking.hotelId, '1');
        }

        // Redirect to payment first with selected method
        const selectedMethod = form.querySelector('input[name="bookingPaymentMethod"]:checked')?.value || 'debit_card';
        const params = new URLSearchParams({
            bookingId: newBooking.id,
            total: String(newBooking.total),
            hotel: encodeURIComponent(newBooking.hotelName),
            checkIn: newBooking.checkIn,
            checkOut: newBooking.checkOut,
            method: selectedMethod
        });
        window.location.href = `payment.html?${params.toString()}`;

    }, 2000);
}

// Create hotel card HTML
function createHotelCard(hotel) {
    const amenitiesHtml = hotel.amenities.map(amenity => 
        `<span class="amenity-tag">${amenity}</span>`
    ).join('');
    
    const isUnavailable = localStorage.getItem('unavailable_'+hotel.id) === '1';
    return `
        <div class="col-lg-4 col-md-6 hotel-card stagger-animation">
            <div class="hotel-image">
                <img src="${hotel.image}" alt="${hotel.name}" loading="lazy">
                <div class="hotel-badge">${isUnavailable ? 'Unavailable' : 'Available'}</div>
                <div class="hotel-rating">
                    <i class="fas fa-star"></i>
                    <span>${hotel.rating}</span>
                </div>
            </div>
            <div class="hotel-content">
                <h3 class="hotel-name">${hotel.name}</h3>
                <div class="hotel-location">
                    <i class="fas fa-map-marker-alt"></i>
                    <span>${hotel.location}</span>
                </div>
                <div class="hotel-stats">
                    <div class="stat-item">
                        <i class="fas fa-users"></i>
                        <span>${hotel.guestCount.toLocaleString()} guests</span>
                    </div>
                    <div class="stat-item">
                        <i class="fas fa-clock"></i>
                        <span>Check-in: ${hotel.checkInTime}</span>
                    </div>
                    <div class="stat-item">
                        <i class="fas fa-clock"></i>
                        <span>Check-out: ${hotel.checkOutTime}</span>
                    </div>
                </div>
                <p class="hotel-description">${hotel.description}</p>
                <div class="hotel-amenities">
                    ${amenitiesHtml}
                </div>
                <div class="hotel-footer">
                    <div class="hotel-price">
                        <span class="price-amount">${formatPrice(hotel.price)}</span>
                        <span class="price-period">per night</span>
                    </div>
                    <button class="book-btn" onclick="openBookingModal(${hotel.id})" ${isUnavailable ? 'disabled' : ''}>
                        <i class="fas fa-calendar-check me-2"></i>Book Now
                    </button>
                </div>
            </div>
        </div>
    `;
}

// Load and display hotels
function loadHotels() {
    console.log('Loading hotels...', hotels.length, 'hotels available');
    
    const loadingState = document.getElementById('loadingState');
    
    // Hide loading state
    if (loadingState) {
        loadingState.style.display = 'none';
    }
    
    // Display all hotels
    displayHotels(hotels);
    
    console.log('All hotels loaded successfully!');
}

// Initialize when page loads
document.addEventListener('DOMContentLoaded', function() {
    console.log('Page loaded, initializing hotels...');
    
    // Set user welcome message
    const userWelcome = document.getElementById('userWelcome');
    if (userWelcome) {
        userWelcome.textContent = 'Welcome, Demo User';
    }
    
    // Load hotels immediately
    loadHotels();
    
    // Set up date inputs
    const today = new Date();
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);
    
    const checkInInput = document.getElementById('checkInDate');
    const checkOutInput = document.getElementById('checkOutDate');
    
    if (checkInInput) {
        checkInInput.value = today.toISOString().split('T')[0];
        checkInInput.min = today.toISOString().split('T')[0];
    }
    
    if (checkOutInput) {
        checkOutInput.value = tomorrow.toISOString().split('T')[0];
        checkOutInput.min = tomorrow.toISOString().split('T')[0];
    }
    
    // Set up booking form event listener
    const bookingForm = document.getElementById('bookingForm');
    if (bookingForm) {
        bookingForm.addEventListener('submit', handleBooking);
        console.log('Booking form event listener added');
    }
    
    // Set up date change listeners for booking summary
    const bookingCheckIn = document.getElementById('bookingCheckIn');
    const bookingCheckOut = document.getElementById('bookingCheckOut');
    
    if (bookingCheckIn) {
        bookingCheckIn.addEventListener('change', updateBookingSummary);
    }
    
    if (bookingCheckOut) {
        bookingCheckOut.addEventListener('change', updateBookingSummary);
    }
    
    console.log('Initialization complete!');
});