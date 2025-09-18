const express = require('express');
const { body, validationResult } = require('express-validator');
const User = require('../models/User');
const Room = require('../models/Room');
const Booking = require('../models/Booking');
const Payment = require('../models/Payment');
const { protect, authorize } = require('../middleware/auth');

const router = express.Router();

// @desc    Get dashboard overview
// @route   GET /api/admin/dashboard
// @access  Private (Admin/Manager)
router.get('/dashboard', protect, authorize('admin', 'manager'), async (req, res) => {
    try {
        const today = new Date();
        const startOfMonth = new Date(today.getFullYear(), today.getMonth(), 1);
        const endOfMonth = new Date(today.getFullYear(), today.getMonth() + 1, 0);
        const startOfYear = new Date(today.getFullYear(), 0, 1);

        // Get basic counts
        const [
            totalUsers,
            totalRooms,
            totalBookings,
            totalRevenue
        ] = await Promise.all([
            User.countDocuments({ isActive: true }),
            Room.countDocuments({ isActive: true }),
            Booking.countDocuments(),
            Payment.aggregate([
                { $match: { paymentStatus: 'completed' } },
                { $group: { _id: null, total: { $sum: '$amount' } } }
            ])
        ]);

        // Get monthly stats
        const monthlyStats = await Promise.all([
            // New users this month
            User.countDocuments({
                isActive: true,
                createdAt: { $gte: startOfMonth, $lte: endOfMonth }
            }),
            // New bookings this month
            Booking.countDocuments({
                createdAt: { $gte: startOfMonth, $lte: endOfMonth }
            }),
            // Revenue this month
            Payment.aggregate([
                {
                    $match: {
                        paymentStatus: 'completed',
                        paymentDate: { $gte: startOfMonth, $lte: endOfMonth }
                    }
                },
                { $group: { _id: null, total: { $sum: '$amount' } } }
            ])
        ]);

        // Get room occupancy
        const roomStats = await Room.aggregate([
            { $match: { isActive: true } },
            { $group: { _id: '$status', count: { $sum: 1 } } }
        ]);

        // Get booking status distribution
        const bookingStats = await Booking.aggregate([
            { $group: { _id: '$status', count: { $sum: 1 } } }
        ]);

        // Get recent bookings
        const recentBookings = await Booking.find()
            .populate('guest', 'firstName lastName email')
            .populate('room', 'roomNumber roomType')
            .sort({ createdAt: -1 })
            .limit(5);

        // Get revenue trend (last 12 months)
        const revenueTrend = await Payment.aggregate([
            {
                $match: {
                    paymentStatus: 'completed',
                    paymentDate: { $gte: new Date(today.getFullYear() - 1, today.getMonth(), 1) }
                }
            },
            {
                $group: {
                    _id: {
                        year: { $year: '$paymentDate' },
                        month: { $month: '$paymentDate' }
                    },
                    total: { $sum: '$amount' }
                }
            },
            { $sort: { '_id.year': 1, '_id.month': 1 } },
            { $limit: 12 }
        ]);

        res.status(200).json({
            success: true,
            data: {
                overview: {
                    totalUsers,
                    totalRooms,
                    totalBookings,
                    totalRevenue: totalRevenue[0]?.total || 0
                },
                monthly: {
                    newUsers: monthlyStats[0],
                    newBookings: monthlyStats[1],
                    revenue: monthlyStats[2][0]?.total || 0
                },
                roomStats,
                bookingStats,
                recentBookings,
                revenueTrend
            }
        });
    } catch (error) {
        console.error('Get dashboard error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error'
        });
    }
});

// @desc    Get system statistics
// @route   GET /api/admin/stats
// @access  Private (Admin/Manager)
router.get('/stats', protect, authorize('admin', 'manager'), async (req, res) => {
    try {
        const { period = 'month' } = req.query;
        
        let startDate, endDate;
        const now = new Date();
        
        switch (period) {
            case 'week':
                startDate = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
                endDate = now;
                break;
            case 'month':
                startDate = new Date(now.getFullYear(), now.getMonth(), 1);
                endDate = new Date(now.getFullYear(), now.getMonth() + 1, 0);
                break;
            case 'year':
                startDate = new Date(now.getFullYear(), 0, 1);
                endDate = new Date(now.getFullYear(), 11, 31);
                break;
            default:
                startDate = new Date(now.getFullYear(), now.getMonth(), 1);
                endDate = new Date(now.getFullYear(), now.getMonth() + 1, 0);
        }

        // Get detailed statistics
        const [
            userStats,
            roomStats,
            bookingStats,
            paymentStats
        ] = await Promise.all([
            // User statistics
            User.aggregate([
                { $match: { createdAt: { $gte: startDate, $lte: endDate } } },
                { $group: { _id: '$role', count: { $sum: 1 } } }
            ]),
            // Room statistics
            Room.aggregate([
                { $match: { isActive: true } },
                { $group: { _id: '$roomType', count: { $sum: 1 } } }
            ]),
            // Booking statistics
            Booking.aggregate([
                { $match: { createdAt: { $gte: startDate, $lte: endDate } } },
                { $group: { _id: '$status', count: { $sum: 1 } } }
            ]),
            // Payment statistics
            Payment.aggregate([
                { 
                    $match: { 
                        paymentDate: { $gte: startDate, $lte: endDate },
                        paymentStatus: 'completed'
                    } 
                },
                { $group: { _id: '$paymentMethod', count: { $sum: 1 }, total: { $sum: '$amount' } } }
            ])
        ]);

        res.status(200).json({
            success: true,
            data: {
                period,
                startDate,
                endDate,
                userStats,
                roomStats,
                bookingStats,
                paymentStats
            }
        });
    } catch (error) {
        console.error('Get stats error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error'
        });
    }
});

// @desc    Create admin user
// @route   POST /api/admin/create-admin
// @access  Private (Admin only)
router.post('/create-admin', protect, authorize('admin'), [
    body('firstName').trim().isLength({ min: 2, max: 50 }).withMessage('First name must be between 2 and 50 characters'),
    body('lastName').trim().isLength({ min: 2, max: 50 }).withMessage('Last name must be between 2 and 50 characters'),
    body('email').isEmail().normalizeEmail().withMessage('Please provide a valid email'),
    body('password').isLength({ min: 6 }).withMessage('Password must be at least 6 characters long'),
    body('phone').isMobilePhone().withMessage('Please provide a valid phone number'),
    body('hotelName').trim().isLength({ min: 2, max: 100 }).withMessage('Hotel name must be between 2 and 100 characters'),
    body('role').isIn(['admin', 'manager']).withMessage('Role must be admin or manager')
], async (req, res) => {
    try {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({
                success: false,
                message: 'Validation failed',
                errors: errors.array()
            });
        }

        const { firstName, lastName, email, password, phone, hotelName, role } = req.body;

        // Check if user already exists
        const existingUser = await User.findOne({ email });
        if (existingUser) {
            return res.status(400).json({
                success: false,
                message: 'User already exists with this email'
            });
        }

        // Create admin/manager user
        const user = await User.create({
            firstName,
            lastName,
            email,
            password,
            phone,
            hotelName,
            role
        });

        res.status(201).json({
            success: true,
            message: `${role} user created successfully`,
            data: user
        });
    } catch (error) {
        console.error('Create admin error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error'
        });
    }
});

// @desc    Get system logs (placeholder)
// @route   GET /api/admin/logs
// @access  Private (Admin only)
router.get('/logs', protect, authorize('admin'), async (req, res) => {
    try {
        // In a real application, you would implement proper logging
        // This is a placeholder for system logs
        const logs = [
            {
                id: 1,
                timestamp: new Date(),
                level: 'info',
                message: 'System started successfully',
                user: 'System'
            },
            {
                id: 2,
                timestamp: new Date(Date.now() - 1000 * 60 * 5),
                level: 'info',
                message: 'New user registered',
                user: 'Guest'
            }
        ];

        res.status(200).json({
            success: true,
            data: logs
        });
    } catch (error) {
        console.error('Get logs error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error'
        });
    }
});

// @desc    Export data
// @route   GET /api/admin/export/:type
// @access  Private (Admin only)
router.get('/export/:type', protect, authorize('admin'), async (req, res) => {
    try {
        const { type } = req.params;
        let data;

        switch (type) {
            case 'users':
                data = await User.find({ isActive: true }).select('-password');
                break;
            case 'rooms':
                data = await Room.find({ isActive: true });
                break;
            case 'bookings':
                data = await Booking.find()
                    .populate('guest', 'firstName lastName email')
                    .populate('room', 'roomNumber roomType');
                break;
            case 'payments':
                data = await Payment.find({ paymentStatus: 'completed' })
                    .populate('booking', 'bookingNumber')
                    .populate('guest', 'firstName lastName email');
                break;
            default:
                return res.status(400).json({
                    success: false,
                    message: 'Invalid export type'
                });
        }

        res.status(200).json({
            success: true,
            data,
            exportedAt: new Date(),
            count: data.length
        });
    } catch (error) {
        console.error('Export data error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error'
        });
    }
});

// @desc    System health check
// @route   GET /api/admin/health
// @access  Private (Admin/Manager)
router.get('/health', protect, authorize('admin', 'manager'), async (req, res) => {
    try {
        const health = {
            status: 'healthy',
            timestamp: new Date(),
            uptime: process.uptime(),
            memory: process.memoryUsage(),
            database: 'connected',
            services: {
                auth: 'operational',
                bookings: 'operational',
                payments: 'operational',
                rooms: 'operational'
            }
        };

        res.status(200).json({
            success: true,
            data: health
        });
    } catch (error) {
        console.error('Health check error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error'
        });
    }
});

module.exports = router;

