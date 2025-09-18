// API Configuration
const API_BASE_URL = 'http://localhost:5000/api';

// Demo mode configuration
const DEMO_MODE = true; // Set to false when backend is ready

// Global variables
let currentUser = null;
let demoHotels = [
    {
        id: 1,
        name: "Grand Palace Hotel",
        location: "New York, USA",
        rating: 4.8,
        price: 299,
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
        price: 199,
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
        price: 399,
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
        price: 249,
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
        price: 179,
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
        price: 159,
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
        price: 425,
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
        price: 189,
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
        price: 520,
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
        price: 380,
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
        price: 320,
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
        price: 650,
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
        price: 295,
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
        price: 750,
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
        price: 275,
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
        price: 195,
        image: "https://images.unsplash.com/photo-1520250497591-112f2f40a3f4?w=500&h=300&fit=crop",
        amenities: ["Nature Tours", "Pool", "Restaurant", "Spa", "WiFi", "Wildlife Viewing"],
        description: "Sustainable eco-lodge nestled in the heart of Costa Rica's pristine rainforest.",
        guestCount: 445,
        checkInTime: "2:30 PM",
        checkOutTime: "11:30 AM"
    }
];

// Utility functions
const showLoading = (button) => {
    const originalText = button.innerHTML;
    button.innerHTML = '<span class="loading"></span> Loading...';
    button.disabled = true;
    return originalText;
};

const hideLoading = (button, originalText) => {
    button.innerHTML = originalText;
    button.disabled = false;
};

const showAlert = (title, message, type = 'success') => {
    if (typeof swal !== 'undefined') {
        swal(title, message, type);
    } else {
        alert(`${title}: ${message}`);
    }
};

// API helper functions
const apiRequest = async (url, options = {}) => {
    try {
        const token = localStorage.getItem('token');
        const config = {
            headers: {
                'Content-Type': 'application/json',
                ...(token && { 'Authorization': `Bearer ${token}` })
            },
            ...options
        };

        const response = await fetch(`${API_BASE_URL}${url}`, config);
        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || 'Something went wrong');
        }

        return data;
    } catch (error) {
        console.error('API Error:', error);
        throw error;
    }
};

// Check if user is already logged in
const checkAuthStatus = () => {
    const token = localStorage.getItem('token');
    const user = localStorage.getItem('user');
    
    if (token && user) {
        currentUser = JSON.parse(user);
        // Redirect to hotels page if already logged in
        if (window.location.pathname === '/' || window.location.pathname === '/index.html') {
            window.location.href = 'hotels.html';
        }
    }
};

// Registration form handling
const handleRegistration = async (e) => {
    e.preventDefault();

    const form = e.target;
    const submitBtn = form.querySelector('button[type="submit"]');
    const originalText = showLoading(submitBtn);

    try {
        const formData = new FormData(form);
        const userData = {
            firstName: formData.get('firstName'),
            lastName: formData.get('lastName'),
            email: formData.get('email'),
            phone: formData.get('phone'),
            hotelName: formData.get('hotelName'),
            password: formData.get('password')
        };

        if (DEMO_MODE) {
            // Demo mode - simulate registration
            await new Promise(resolve => setTimeout(resolve, 1500));
            
            // Store user data in localStorage for demo
            const demoUser = {
                id: Date.now(),
                firstName: userData.firstName,
                lastName: userData.lastName,
                email: userData.email,
                phone: userData.phone,
                hotelName: userData.hotelName,
                role: 'user'
            };
            
            localStorage.setItem('demoUser', JSON.stringify(demoUser));
            
            showAlert('Success!', 'Registration successful! You can now login.', 'success');
        } else {
            // Real API call
            const response = await apiRequest('/auth/register', {
                method: 'POST',
                body: JSON.stringify(userData)
            });

            showAlert('Success!', 'Registration successful! You can now login.', 'success');
        }
        
        // Close modal and switch to login
        const registerModal = bootstrap.Modal.getInstance(document.getElementById('registerModal'));
        registerModal.hide();
        
        // Clear form
        form.reset();
        
        // Show login modal
        setTimeout(() => {
            const loginModal = new bootstrap.Modal(document.getElementById('loginModal'));
            loginModal.show();
        }, 1000);

    } catch (error) {
        showAlert('Registration Failed', error.message, 'error');
    } finally {
        hideLoading(submitBtn, originalText);
    }
};

// Login form handling
const handleLogin = async (e) => {
    e.preventDefault();

    const form = e.target;
    const submitBtn = form.querySelector('button[type="submit"]');
    const originalText = showLoading(submitBtn);

    try {
        const email = form.querySelector('#loginEmail').value;
        const password = form.querySelector('#loginPassword').value;

        if (DEMO_MODE) {
            // Demo mode - simulate login
            await new Promise(resolve => setTimeout(resolve, 1500));
            
            // Check if user exists in demo data
            const demoUser = localStorage.getItem('demoUser');
            if (demoUser) {
                const user = JSON.parse(demoUser);
                if (user.email === email) {
                    // Store demo session
                    localStorage.setItem('token', 'demo-token-' + Date.now());
                    localStorage.setItem('user', JSON.stringify(user));
                    currentUser = user;
                    
                    showAlert('Welcome!', `Welcome back, ${user.firstName}!`, 'success');
                } else {
                    throw new Error('Invalid email or password');
                }
            } else {
                // Create demo user for any email
                const demoUser = {
                    id: Date.now(),
                    firstName: 'Demo',
                    lastName: 'User',
                    email: email,
                    phone: '+1234567890',
                    hotelName: 'Demo Hotel',
                    role: 'user'
                };
                
                localStorage.setItem('demoUser', JSON.stringify(demoUser));
                localStorage.setItem('token', 'demo-token-' + Date.now());
                localStorage.setItem('user', JSON.stringify(demoUser));
                currentUser = demoUser;
                
                showAlert('Welcome!', `Welcome, ${demoUser.firstName}!`, 'success');
            }
        } else {
            // Real API call
            const response = await apiRequest('/auth/login', {
                method: 'POST',
                body: JSON.stringify({ email, password })
            });

            // Store token and user data
            localStorage.setItem('token', response.token);
            localStorage.setItem('user', JSON.stringify(response.user));
            currentUser = response.user;

            showAlert('Welcome!', `Welcome back, ${response.user.firstName}!`, 'success');
        }
        
        // Close modal
        const loginModal = bootstrap.Modal.getInstance(document.getElementById('loginModal'));
        loginModal.hide();
        
        // Clear form
        form.reset();
        
        // Redirect to hotel listing page
        setTimeout(() => {
            window.location.href = 'hotels.html';
        }, 1500);

    } catch (error) {
        showAlert('Login Failed', error.message, 'error');
    } finally {
        hideLoading(submitBtn, originalText);
    }
};

// Logout function
const logout = async () => {
    try {
        await apiRequest('/auth/logout', { method: 'GET' });
    } catch (error) {
        console.error('Logout error:', error);
    } finally {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        currentUser = null;
        window.location.href = '/';
    }
};

// Initialize the application
document.addEventListener('DOMContentLoaded', () => {
    // Check authentication status
    checkAuthStatus();

    // Add event listeners
    const regForm = document.querySelector('.reg-form');
    const loginForm = document.querySelector('.login-form');

    if (regForm) {
        regForm.addEventListener('submit', handleRegistration);
    }

    if (loginForm) {
        loginForm.addEventListener('submit', handleLogin);
    }

    // Initialize enhanced UI features
    initializeAnimations();
    initializeCounters();
    initializePasswordStrength();
    initializeFormValidation();

    // Add smooth scrolling for navigation links
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            e.preventDefault();
            const target = document.querySelector(this.getAttribute('href'));
            if (target) {
                target.scrollIntoView({
                    behavior: 'smooth',
                    block: 'start'
                });
            }
        });
    });
});

// Initialize animations
const initializeAnimations = () => {
    // Intersection Observer for scroll animations
    const observerOptions = {
        threshold: 0.1,
        rootMargin: '0px 0px -50px 0px'
    };

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('fade-in');
                
                // Add staggered animation for feature cards
                if (entry.target.classList.contains('feature-card')) {
                    const cards = document.querySelectorAll('.feature-card');
                    const index = Array.from(cards).indexOf(entry.target);
                    entry.target.style.animationDelay = `${index * 0.1}s`;
                }
            }
        });
    }, observerOptions);

    // Observe elements for animation
    document.querySelectorAll('.feature-card, .stat-card, .section-header').forEach(el => {
        observer.observe(el);
    });

    // Parallax effect for hero shapes
    window.addEventListener('scroll', () => {
        const scrolled = window.pageYOffset;
        const shapes = document.querySelectorAll('.shape');
        
        shapes.forEach((shape, index) => {
            const speed = 0.5 + (index * 0.1);
            shape.style.transform = `translateY(${scrolled * speed}px) rotate(${scrolled * 0.1}deg)`;
        });
    });
};

// Initialize counter animations
const initializeCounters = () => {
    const counters = document.querySelectorAll('.stat-number[data-count]');
    
    const counterObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const counter = entry.target;
                const target = parseFloat(counter.getAttribute('data-count'));
                const duration = 2000; // 2 seconds
                const increment = target / (duration / 16); // 60fps
                let current = 0;
                
                const updateCounter = () => {
                    current += increment;
                    if (current < target) {
                        counter.textContent = Math.floor(current);
                        requestAnimationFrame(updateCounter);
            } else {
                        counter.textContent = target;
                    }
                };
                
                updateCounter();
                counterObserver.unobserve(counter);
            }
        });
    }, { threshold: 0.5 });
    
    counters.forEach(counter => {
        counterObserver.observe(counter);
    });
};

// Initialize password strength indicator
const initializePasswordStrength = () => {
    const passwordInput = document.getElementById('password');
    const strengthFill = document.querySelector('.strength-fill');
    const strengthText = document.querySelector('.strength-text');
    
    if (passwordInput && strengthFill && strengthText) {
        passwordInput.addEventListener('input', (e) => {
            const password = e.target.value;
            const strength = calculatePasswordStrength(password);
            
            strengthFill.style.width = `${strength.percentage}%`;
            strengthFill.style.background = strength.color;
            strengthText.textContent = strength.text;
        });
    }
};

// Calculate password strength
const calculatePasswordStrength = (password) => {
    let score = 0;
    let feedback = [];
    
    if (password.length >= 8) score += 25;
    else feedback.push('At least 8 characters');
    
    if (/[a-z]/.test(password)) score += 25;
    else feedback.push('Lowercase letters');
    
    if (/[A-Z]/.test(password)) score += 25;
    else feedback.push('Uppercase letters');
    
    if (/[0-9]/.test(password)) score += 25;
    else feedback.push('Numbers');
    
    if (/[^A-Za-z0-9]/.test(password)) score += 25;
    else feedback.push('Special characters');
    
    if (score < 25) {
        return { percentage: 20, color: 'var(--danger-gradient)', text: 'Very Weak' };
    } else if (score < 50) {
        return { percentage: 40, color: 'var(--warning-gradient)', text: 'Weak' };
    } else if (score < 75) {
        return { percentage: 60, color: 'var(--warning-gradient)', text: 'Fair' };
    } else if (score < 100) {
        return { percentage: 80, color: 'var(--success-gradient)', text: 'Good' };
        } else {
        return { percentage: 100, color: 'var(--success-gradient)', text: 'Strong' };
    }
};

// Initialize form validation
const initializeFormValidation = () => {
    const forms = document.querySelectorAll('.modern-form');
    
    forms.forEach(form => {
        const inputs = form.querySelectorAll('.modern-input');
        
        inputs.forEach(input => {
            input.addEventListener('blur', validateField);
            input.addEventListener('input', clearValidation);
        });
    });
};

// Validate individual field
const validateField = (e) => {
    const field = e.target;
    const value = field.value.trim();
    const type = field.type;
    const required = field.hasAttribute('required');
    
    let isValid = true;
    let message = '';
    
    if (required && !value) {
        isValid = false;
        message = 'This field is required';
    } else if (type === 'email' && value && !isValidEmail(value)) {
        isValid = false;
        message = 'Please enter a valid email address';
    } else if (type === 'tel' && value && !isValidPhone(value)) {
        isValid = false;
        message = 'Please enter a valid phone number';
    }
    
    showFieldValidation(field, isValid, message);
};

// Clear validation
const clearValidation = (e) => {
    const field = e.target;
    field.classList.remove('is-invalid', 'is-valid');
    
    const feedback = field.parentNode.querySelector('.invalid-feedback');
    if (feedback) {
        feedback.remove();
    }
};

// Show field validation
const showFieldValidation = (field, isValid, message) => {
    field.classList.remove('is-invalid', 'is-valid');
    
    const existingFeedback = field.parentNode.querySelector('.invalid-feedback');
    if (existingFeedback) {
        existingFeedback.remove();
    }
    
    if (!isValid) {
        field.classList.add('is-invalid');
        const feedback = document.createElement('div');
        feedback.className = 'invalid-feedback';
        feedback.textContent = message;
        field.parentNode.appendChild(feedback);
    } else if (field.value.trim()) {
        field.classList.add('is-valid');
    }
};

// Utility functions
const isValidEmail = (email) => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
};

const isValidPhone = (phone) => {
    const phoneRegex = /^[\+]?[1-9][\d]{0,15}$/;
    return phoneRegex.test(phone.replace(/\s/g, ''));
};

// Toggle password visibility
const togglePassword = (inputId) => {
    const input = document.getElementById(inputId);
    const toggle = input.parentNode.querySelector('.password-toggle i');
    
    if (input.type === 'password') {
        input.type = 'text';
        toggle.classList.remove('fa-eye');
        toggle.classList.add('fa-eye-slash');
    } else {
        input.type = 'password';
        toggle.classList.remove('fa-eye-slash');
        toggle.classList.add('fa-eye');
    }
};

// Add typing effect to hero title
const addTypingEffect = () => {
    const titleElement = document.querySelector('.hero-title');
    if (!titleElement) return;
    
    const text = titleElement.textContent;
    titleElement.textContent = '';
    
    let i = 0;
    const typeWriter = () => {
        if (i < text.length) {
            titleElement.textContent += text.charAt(i);
            i++;
            setTimeout(typeWriter, 50);
        }
    };
    
    setTimeout(typeWriter, 1000);
};

// Initialize typing effect after page load
window.addEventListener('load', () => {
    setTimeout(addTypingEffect, 500);
});

// Export functions for use in other files
window.HotelAPI = {
    apiRequest,
    logout,
    currentUser: () => currentUser,
    showAlert
};