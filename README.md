# Hotel Management System

A comprehensive hotel management system built with Node.js, Express, MongoDB, and modern frontend technologies. This system provides complete hotel operations management including room management, booking system, payment processing, and administrative dashboard.

## Features

### 🏨 Core Features
- **User Management**: Registration, authentication, and role-based access control
- **Room Management**: Add, edit, delete rooms with availability tracking
- **Booking System**: Real-time booking with availability checking
- **Payment Processing**: Secure payment handling with multiple methods
- **Dashboard**: Comprehensive admin dashboard with analytics
- **Guest Management**: Complete guest information management
- **Reports**: Detailed reporting and analytics

### 🔐 Authentication & Security
- JWT-based authentication
- Role-based access control (Admin, Manager, Staff, Guest)
- Password hashing with bcrypt
- Input validation and sanitization
- Rate limiting and security headers

### 📱 Modern UI/UX
- Responsive design for all devices
- Modern gradient design with smooth animations
- Interactive dashboard with real-time updates
- Modal-based forms for better user experience
- Loading states and error handling

## Technology Stack

### Backend
- **Node.js** - Runtime environment
- **Express.js** - Web framework
- **MongoDB** - Database
- **Mongoose** - ODM for MongoDB
- **JWT** - Authentication
- **bcryptjs** - Password hashing
- **Express Validator** - Input validation
- **Helmet** - Security middleware
- **CORS** - Cross-origin resource sharing

### Frontend
- **HTML5** - Markup
- **CSS3** - Styling with modern features
- **JavaScript (ES6+)** - Client-side logic
- **Bootstrap 5** - UI framework
- **Font Awesome** - Icons
- **SweetAlert2** - Beautiful alerts

## Installation & Setup

### Prerequisites
- Node.js (v14 or higher)
- MongoDB (v4.4 or higher)
- npm or yarn

### 1. Clone the Repository
```bash
git clone <repository-url>
cd hotel-management-system
```

### 2. Install Dependencies
```bash
npm install
```

### 3. Environment Configuration
Create a `.env` file in the root directory:
```env
NODE_ENV=development
PORT=5000
MONGODB_URI=mongodb://localhost:27017/hotel_management
JWT_SECRET=your_super_secret_jwt_key_here_change_in_production
JWT_EXPIRE=7d
FRONTEND_URL=http://localhost:3000

# Email configuration (optional)
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_USER=your_email@gmail.com
EMAIL_PASS=your_app_password

# Payment gateway (optional)
STRIPE_SECRET_KEY=your_stripe_secret_key
STRIPE_PUBLISHABLE_KEY=your_stripe_publishable_key
```

### 4. Start MongoDB
Make sure MongoDB is running on your system:
```bash
# For Windows
net start MongoDB

# For macOS/Linux
sudo systemctl start mongod
```

### 5. Run the Application
```bash
# Development mode
npm run dev

# Production mode
npm start
```

The application will be available at `http://localhost:5000`

## API Documentation

### Authentication Endpoints

#### Register User
```http
POST /api/auth/register
Content-Type: application/json

{
  "firstName": "John",
  "lastName": "Doe",
  "email": "john@example.com",
  "password": "password123",
  "phone": "1234567890",
  "hotelName": "Grand Hotel"
}
```

#### Login User
```http
POST /api/auth/login
Content-Type: application/json

{
  "email": "john@example.com",
  "password": "password123"
}
```

#### Get Current User
```http
GET /api/auth/me
Authorization: Bearer <token>
```

### Room Management

#### Get All Rooms
```http
GET /api/rooms
```

#### Create Room (Admin/Manager only)
```http
POST /api/rooms
Authorization: Bearer <token>
Content-Type: application/json

{
  "roomNumber": "101",
  "roomType": "deluxe",
  "floor": 1,
  "capacity": 2,
  "pricePerNight": 150,
  "amenities": ["wifi", "tv", "ac"],
  "bedType": "queen"
}
```

#### Check Room Availability
```http
GET /api/rooms/availability/check?checkIn=2024-01-15&checkOut=2024-01-20&roomType=deluxe
```

### Booking Management

#### Create Booking
```http
POST /api/bookings
Authorization: Bearer <token>
Content-Type: application/json

{
  "room": "room_id",
  "checkIn": "2024-01-15",
  "checkOut": "2024-01-20",
  "numberOfGuests": {
    "adults": 2,
    "children": 1,
    "infants": 0
  },
  "specialRequests": "Late checkout requested"
}
```

#### Get User Bookings
```http
GET /api/bookings/user/my-bookings
Authorization: Bearer <token>
```

#### Check In Guest
```http
PUT /api/bookings/:id/checkin
Authorization: Bearer <token>
```

#### Check Out Guest
```http
PUT /api/bookings/:id/checkout
Authorization: Bearer <token>
```

### Payment Management

#### Create Payment
```http
POST /api/payments
Authorization: Bearer <token>
Content-Type: application/json

{
  "booking": "booking_id",
  "amount": 750,
  "paymentMethod": "credit_card",
  "currency": "USD"
}
```

#### Get Payment Statistics
```http
GET /api/payments/stats/overview
Authorization: Bearer <token>
```

### Admin Dashboard

#### Get Dashboard Overview
```http
GET /api/admin/dashboard
Authorization: Bearer <token>
```

#### Get System Statistics
```http
GET /api/admin/stats?period=month
Authorization: Bearer <token>
```

## User Roles

### Admin
- Full system access
- User management
- System configuration
- All CRUD operations

### Manager
- Hotel operations management
- Booking management
- Room management
- Staff management
- Reports access

### Staff
- Booking operations
- Guest check-in/check-out
- Room status updates
- Limited reporting

### Guest
- View own bookings
- Create bookings
- Update profile
- Payment processing

## Database Schema

### User Model
```javascript
{
  firstName: String,
  lastName: String,
  email: String (unique),
  password: String (hashed),
  phone: String,
  hotelName: String,
  role: String (admin/manager/staff/guest),
  isActive: Boolean,
  preferences: Object,
  createdAt: Date,
  updatedAt: Date
}
```

### Room Model
```javascript
{
  roomNumber: String (unique),
  roomType: String,
  floor: Number,
  capacity: Number,
  pricePerNight: Number,
  amenities: [String],
  status: String,
  description: String,
  isActive: Boolean,
  createdAt: Date,
  updatedAt: Date
}
```

### Booking Model
```javascript
{
  bookingNumber: String (unique),
  guest: ObjectId (User),
  room: ObjectId (Room),
  checkIn: Date,
  checkOut: Date,
  numberOfGuests: Object,
  totalAmount: Number,
  status: String,
  paymentStatus: String,
  specialRequests: String,
  createdAt: Date,
  updatedAt: Date
}
```

### Payment Model
```javascript
{
  paymentId: String (unique),
  booking: ObjectId (Booking),
  guest: ObjectId (User),
  amount: Number,
  currency: String,
  paymentMethod: String,
  paymentStatus: String,
  transactionId: String,
  paymentDate: Date,
  createdAt: Date,
  updatedAt: Date
}
```

## Development

### Project Structure
```
hotel-management-system/
├── models/           # Database models
├── routes/           # API routes
├── middleware/       # Custom middleware
├── css/             # Stylesheets
├── js/              # Client-side JavaScript
├── profile/         # Dashboard pages
├── server.js        # Main server file
├── package.json     # Dependencies
└── README.md        # Documentation
```

### Adding New Features

1. **Create Model**: Define database schema in `models/`
2. **Create Routes**: Add API endpoints in `routes/`
3. **Add Middleware**: Implement authentication/validation
4. **Update Frontend**: Add UI components and API calls
5. **Test**: Ensure all functionality works correctly

### Code Style
- Use ES6+ features
- Follow RESTful API conventions
- Implement proper error handling
- Add input validation
- Use meaningful variable names
- Add comments for complex logic

## Deployment

### Production Environment
1. Set `NODE_ENV=production`
2. Use a production MongoDB instance
3. Set strong JWT secrets
4. Configure proper CORS settings
5. Use a reverse proxy (nginx)
6. Enable HTTPS
7. Set up monitoring and logging

### Docker Deployment (Optional)
```dockerfile
FROM node:16-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production
COPY . .
EXPOSE 5000
CMD ["npm", "start"]
```

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## License

This project is licensed under the MIT License.

## Support

For support and questions:
- Create an issue in the repository
- Check the documentation
- Review the API endpoints

## Changelog

### Version 1.0.0
- Initial release
- Complete hotel management system
- User authentication and authorization
- Room and booking management
- Payment processing
- Admin dashboard
- Modern responsive UI

---

**Built with ❤️ for efficient hotel management**



#   H o t e l _ M a n a g e m e n t _ S y s t e m  
 