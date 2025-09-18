# Hotel Management System - Setup Guide

This guide will help you set up and run the Hotel Management System on your local machine.

## Quick Start

### Prerequisites
Before you begin, ensure you have the following installed:
- **Node.js** (v14 or higher) - [Download here](https://nodejs.org/)
- **MongoDB** (v4.4 or higher) - [Download here](https://www.mongodb.com/try/download/community)
- **Git** - [Download here](https://git-scm.com/)

### Step 1: Download and Install Dependencies

1. **Download the project files** to your computer
2. **Open Command Prompt/Terminal** in the project folder
3. **Install dependencies**:
   ```bash
   npm install
   ```

### Step 2: Set Up MongoDB

#### Option A: Local MongoDB Installation
1. **Install MongoDB** from the official website
2. **Start MongoDB service**:
   - **Windows**: Open Services and start "MongoDB" service
   - **macOS**: Run `brew services start mongodb-community`
   - **Linux**: Run `sudo systemctl start mongod`

#### Option B: MongoDB Atlas (Cloud)
1. Go to [MongoDB Atlas](https://www.mongodb.com/atlas)
2. Create a free account and cluster
3. Get your connection string
4. Update the `MONGODB_URI` in your environment file

### Step 3: Configure Environment Variables

1. **Create a `.env` file** in the project root directory
2. **Add the following content**:
   ```env
   NODE_ENV=development
   PORT=5000
   MONGODB_URI=mongodb://localhost:27017/hotel_management
   JWT_SECRET=your_super_secret_jwt_key_here_change_in_production
   JWT_EXPIRE=7d
   FRONTEND_URL=http://localhost:3000
   ```

### Step 4: Start the Application

1. **Start the server**:
   ```bash
   npm start
   ```
   
   Or for development with auto-restart:
   ```bash
   npm run dev
   ```

2. **Open your browser** and go to: `http://localhost:5000`

## Detailed Setup Instructions

### Windows Setup

1. **Install Node.js**:
   - Download from [nodejs.org](https://nodejs.org/)
   - Run the installer and follow the setup wizard
   - Verify installation: `node --version`

2. **Install MongoDB**:
   - Download from [mongodb.com](https://www.mongodb.com/try/download/community)
   - Run the installer
   - MongoDB will be installed as a Windows service
   - Start the service from Windows Services

3. **Clone/Download Project**:
   - Extract the project files to a folder
   - Open Command Prompt in that folder

4. **Install Dependencies**:
   ```cmd
   npm install
   ```

5. **Create Environment File**:
   - Create a new file named `.env` in the project root
   - Add the environment variables as shown above

6. **Start the Application**:
   ```cmd
   npm start
   ```

### macOS Setup

1. **Install Homebrew** (if not already installed):
   ```bash
   /bin/bash -c "$(curl -fsSL https://raw.githubusercontent.com/Homebrew/install/HEAD/install.sh)"
   ```

2. **Install Node.js**:
   ```bash
   brew install node
   ```

3. **Install MongoDB**:
   ```bash
   brew tap mongodb/brew
   brew install mongodb-community
   brew services start mongodb-community
   ```

4. **Setup Project**:
   ```bash
   cd /path/to/project
   npm install
   ```

5. **Create Environment File**:
   ```bash
   touch .env
   # Edit the file and add environment variables
   ```

6. **Start Application**:
   ```bash
   npm start
   ```

### Linux Setup

1. **Install Node.js**:
   ```bash
   curl -fsSL https://deb.nodesource.com/setup_16.x | sudo -E bash -
   sudo apt-get install -y nodejs
   ```

2. **Install MongoDB**:
   ```bash
   wget -qO - https://www.mongodb.org/static/pgp/server-5.0.asc | sudo apt-key add -
   echo "deb [ arch=amd64,arm64 ] https://repo.mongodb.org/apt/ubuntu focal/mongodb-org/5.0 multiverse" | sudo tee /etc/apt/sources.list.d/mongodb-org-5.0.list
   sudo apt-get update
   sudo apt-get install -y mongodb-org
   sudo systemctl start mongod
   sudo systemctl enable mongod
   ```

3. **Setup Project**:
   ```bash
   cd /path/to/project
   npm install
   ```

4. **Create Environment File**:
   ```bash
   nano .env
   # Add environment variables
   ```

5. **Start Application**:
   ```bash
   npm start
   ```

## First Time Usage

### 1. Access the Application
- Open your browser
- Navigate to `http://localhost:5000`
- You should see the Hotel Management System homepage

### 2. Create Your First Account
- Click the "Register" button
- Fill in the registration form:
  - First Name: Your first name
  - Last Name: Your last name
  - Email: Your email address
  - Phone: Your phone number
  - Hotel Name: Your hotel name
  - Password: A secure password
- Click "Register"

### 3. Login to Dashboard
- Use your email and password to login
- You'll be redirected to the dashboard

### 4. Add Rooms (Optional)
- Go to the "Rooms" tab
- Click "Add Room"
- Fill in room details:
  - Room Number: e.g., "101"
  - Room Type: Select from dropdown
  - Floor: Floor number
  - Capacity: Number of guests
  - Price per Night: Room rate
  - Amenities: Select available amenities
- Click "Save"

### 5. Create a Booking
- Go to the "Bookings" tab
- Click "New Booking"
- Fill in booking details:
  - Guest Email: Guest's email
  - Room: Select available room
  - Check-in Date: Arrival date
  - Check-out Date: Departure date
  - Number of Guests: Adults, children, infants
  - Special Requests: Any special requirements
- Click "Create Booking"

## Troubleshooting

### Common Issues

#### 1. "Cannot connect to MongoDB"
**Solution**:
- Ensure MongoDB is running
- Check if the connection string in `.env` is correct
- For local MongoDB: `mongodb://localhost:27017/hotel_management`
- For MongoDB Atlas: Use your cluster connection string

#### 2. "Port 5000 is already in use"
**Solution**:
- Change the PORT in your `.env` file to a different number (e.g., 3000, 8000)
- Or stop the service using port 5000

#### 3. "Module not found" errors
**Solution**:
- Run `npm install` again
- Delete `node_modules` folder and `package-lock.json`, then run `npm install`

#### 4. "Permission denied" errors
**Solution**:
- On macOS/Linux: Use `sudo` for system-level operations
- On Windows: Run Command Prompt as Administrator

#### 5. Frontend not loading properly
**Solution**:
- Check browser console for errors
- Ensure all CSS and JS files are loading
- Clear browser cache and refresh

### Getting Help

If you encounter issues:

1. **Check the console** for error messages
2. **Verify all prerequisites** are installed correctly
3. **Check the environment variables** in your `.env` file
4. **Ensure MongoDB is running** and accessible
5. **Try restarting** the application

### Logs and Debugging

- **Server logs**: Check the terminal where you ran `npm start`
- **Browser logs**: Open Developer Tools (F12) and check Console tab
- **Database logs**: Check MongoDB logs for connection issues

## Production Deployment

For production deployment:

1. **Set NODE_ENV=production** in your environment
2. **Use a production MongoDB instance** (MongoDB Atlas recommended)
3. **Set strong JWT secrets**
4. **Use HTTPS** for security
5. **Set up proper logging and monitoring**
6. **Use a process manager** like PM2

## Support

If you need help:
- Check this setup guide first
- Review the main README.md file
- Check the API documentation
- Create an issue if you find bugs

---

**Happy Hotel Managing! 🏨**



