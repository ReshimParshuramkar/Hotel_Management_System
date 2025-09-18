const express = require('express');
const { body, validationResult } = require('express-validator');
const Booking = require('../models/Booking');
const Room = require('../models/Room');
const User = require('../models/User');
const { protect, authorize } = require('../middleware/auth');

const router = express.Router();

// @desc    Get all bookings
// @route   GET /api/bookings
// @access  Private (Admin/Manager)
router.get('/', protect, authorize('admin', 'manager'), async (req, res) => {
    try {
        const page = parseInt(req.query.page) || 1;
        const limit = parseInt(req.query.limit) || 10;
        const skip = (page - 1) * limit;

        // Build filter object
        const filter = {};
        if (req.query.status) filter.status = req.query.status;
        if (req.query.roomType) {
            const rooms = await Room.find({ roomType: req.query.roomType }).select('_id');
            filter.room = { $in: rooms.map(room => room._id) };
        }
        if (req.query.checkIn) {
            filter.checkIn = { $gte: new Date(req.query.checkIn) };
        }
        if (req.query.checkOut) {
            filter.checkOut = { $lte: new Date(req.query.checkOut) };
        }

        const bookings = await Booking.find(filter)
            .populate('guest', 'firstName lastName email phone')
            .populate('room', 'roomNumber roomType pricePerNight')
            .populate('createdBy', 'firstName lastName')
            .sort({ createdAt: -1 })
            .skip(skip)
            .limit(limit);

        const total = await Booking.countDocuments(filter);

        res.status(200).json({
            success: true,
            count: bookings.length,
            total,
            page,
            pages: Math.ceil(total / limit),
            data: bookings
        });
    } catch (error) {
        console.error('Get bookings error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error'
        });
    }
});

// @desc    Get single booking
// @route   GET /api/bookings/:id
// @access  Private
router.get('/:id', protect, async (req, res) => {
    try {
        const booking = await Booking.findById(req.params.id)
            .populate('guest', 'firstName lastName email phone')
            .populate('room', 'roomNumber roomType pricePerNight amenities')
            .populate('createdBy', 'firstName lastName')
            .populate('lastModifiedBy', 'firstName lastName');

        if (!booking) {
            return res.status(404).json({
                success: false,
                message: 'Booking not found'
            });
        }

        // Check if user can access this booking
        if (req.user.role === 'guest' && booking.guest._id.toString() !== req.user.id) {
            return res.status(403).json({
                success: false,
                message: 'Not authorized to access this booking'
            });
        }

        res.status(200).json({
            success: true,
            data: booking
        });
    } catch (error) {
        console.error('Get booking error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error'
        });
    }
});

// @desc    Create new booking
// @route   POST /api/bookings
// @access  Private
router.post('/', protect, [
    body('room').isMongoId().withMessage('Valid room ID is required'),
    body('checkIn').isISO8601().withMessage('Valid check-in date is required'),
    body('checkOut').isISO8601().withMessage('Valid check-out date is required'),
    body('numberOfGuests.adults').isInt({ min: 1, max: 10 }).withMessage('Adults must be between 1 and 10'),
    body('numberOfGuests.children').optional().isInt({ min: 0, max: 5 }).withMessage('Children must be between 0 and 5'),
    body('numberOfGuests.infants').optional().isInt({ min: 0, max: 2 }).withMessage('Infants must be between 0 and 2')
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

        const { room, checkIn, checkOut, numberOfGuests, specialRequests, notes } = req.body;

        // Check if room exists and is available
        const roomData = await Room.findById(room);
        if (!roomData) {
            return res.status(404).json({
                success: false,
                message: 'Room not found'
            });
        }

        if (roomData.status !== 'available') {
            return res.status(400).json({
                success: false,
                message: 'Room is not available for booking'
            });
        }

        // Check for overlapping bookings
        const overlappingBooking = await Booking.findOne({
            room: room,
            status: { $in: ['confirmed', 'checked_in'] },
            $or: [
                {
                    checkIn: { $lt: new Date(checkOut) },
                    checkOut: { $gt: new Date(checkIn) }
                }
            ]
        });

        if (overlappingBooking) {
            return res.status(400).json({
                success: false,
                message: 'Room is not available for the selected dates'
            });
        }

        // Calculate total amount
        const nights = Math.ceil((new Date(checkOut) - new Date(checkIn)) / (1000 * 60 * 60 * 24));
        const totalAmount = roomData.pricePerNight * nights;

        // Create booking
        const booking = await Booking.create({
            guest: req.user.id,
            room,
            checkIn: new Date(checkIn),
            checkOut: new Date(checkOut),
            numberOfGuests,
            totalAmount,
            specialRequests,
            notes,
            createdBy: req.user.id
        });

        // Immediately mark room reserved to prevent further bookings
        await Room.findByIdAndUpdate(room, { status: 'reserved' });

        // Populate the booking data
        await booking.populate([
            { path: 'guest', select: 'firstName lastName email phone' },
            { path: 'room', select: 'roomNumber roomType pricePerNight' }
        ]);

        res.status(201).json({
            success: true,
            data: booking
        });
    } catch (error) {
        console.error('Create booking error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error'
        });
    }
});

// @desc    Update booking
// @route   PUT /api/bookings/:id
// @access  Private
router.put('/:id', protect, [
    body('checkIn').optional().isISO8601().withMessage('Valid check-in date is required'),
    body('checkOut').optional().isISO8601().withMessage('Valid check-out date is required'),
    body('numberOfGuests.adults').optional().isInt({ min: 1, max: 10 }),
    body('numberOfGuests.children').optional().isInt({ min: 0, max: 5 }),
    body('numberOfGuests.infants').optional().isInt({ min: 0, max: 2 })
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

        let booking = await Booking.findById(req.params.id);

        if (!booking) {
            return res.status(404).json({
                success: false,
                message: 'Booking not found'
            });
        }

        // Check authorization
        if (req.user.role === 'guest' && booking.guest.toString() !== req.user.id) {
            return res.status(403).json({
                success: false,
                message: 'Not authorized to update this booking'
            });
        }

        // Check if booking can be modified
        if (booking.status === 'checked_out' || booking.status === 'cancelled') {
            return res.status(400).json({
                success: false,
                message: 'Cannot modify completed or cancelled bookings'
            });
        }

        // Update booking
        const updateData = {
            ...req.body,
            lastModifiedBy: req.user.id
        };

        // Recalculate total if dates or room changed
        if (req.body.checkIn || req.body.checkOut || req.body.room) {
            const roomId = req.body.room || booking.room;
            const checkIn = new Date(req.body.checkIn || booking.checkIn);
            const checkOut = new Date(req.body.checkOut || booking.checkOut);
            
            const roomData = await Room.findById(roomId);
            const nights = Math.ceil((checkOut - checkIn) / (1000 * 60 * 60 * 24));
            updateData.totalAmount = roomData.pricePerNight * nights;
        }

        booking = await Booking.findByIdAndUpdate(req.params.id, updateData, {
            new: true,
            runValidators: true
        }).populate([
            { path: 'guest', select: 'firstName lastName email phone' },
            { path: 'room', select: 'roomNumber roomType pricePerNight' }
        ]);

        res.status(200).json({
            success: true,
            data: booking
        });
    } catch (error) {
        console.error('Update booking error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error'
        });
    }
});

// @desc    Cancel booking
// @route   PUT /api/bookings/:id/cancel
// @access  Private
router.put('/:id/cancel', protect, [
    body('reason').optional().isString().isLength({ max: 500 })
], async (req, res) => {
    try {
        const booking = await Booking.findById(req.params.id);

        if (!booking) {
            return res.status(404).json({
                success: false,
                message: 'Booking not found'
            });
        }

        // Check authorization
        if (req.user.role === 'guest' && booking.guest.toString() !== req.user.id) {
            return res.status(403).json({
                success: false,
                message: 'Not authorized to cancel this booking'
            });
        }

        // Check if booking can be cancelled
        if (!booking.canBeCancelled()) {
            return res.status(400).json({
                success: false,
                message: 'Booking cannot be cancelled at this time'
            });
        }

        // Calculate refund amount based on cancellation policy
        let refundAmount = 0;
        const now = new Date();
        const hoursUntilCheckIn = (booking.checkIn - now) / (1000 * 60 * 60);

        if (booking.cancellationPolicy === 'free_cancellation') {
            refundAmount = booking.totalAmount;
        } else if (booking.cancellationPolicy === 'partial_refund' && hoursUntilCheckIn > 24) {
            refundAmount = booking.totalAmount * 0.5; // 50% refund
        }

        // Update booking
        booking.status = 'cancelled';
        booking.cancellationDate = new Date();
        booking.cancellationReason = req.body.reason || 'Cancelled by guest';
        booking.refundAmount = refundAmount;
        booking.lastModifiedBy = req.user.id;

        await booking.save();

        // Free the room back to available when booking is cancelled
        await Room.findByIdAndUpdate(booking.room, { status: 'available' });

        res.status(200).json({
            success: true,
            message: 'Booking cancelled successfully',
            refundAmount
        });
    } catch (error) {
        console.error('Cancel booking error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error'
        });
    }
});

// @desc    Check in guest
// @route   PUT /api/bookings/:id/checkin
// @access  Private (Admin/Manager/Staff)
router.put('/:id/checkin', protect, authorize('admin', 'manager', 'staff'), async (req, res) => {
    try {
        const booking = await Booking.findById(req.params.id);

        if (!booking) {
            return res.status(404).json({
                success: false,
                message: 'Booking not found'
            });
        }

        if (booking.status !== 'confirmed') {
            return res.status(400).json({
                success: false,
                message: 'Only confirmed bookings can be checked in'
            });
        }

        // Update booking status
        booking.status = 'checked_in';
        booking.checkInTime = new Date();
        booking.lastModifiedBy = req.user.id;

        // Update room status
        await Room.findByIdAndUpdate(booking.room, { status: 'occupied' });

        await booking.save();

        res.status(200).json({
            success: true,
            message: 'Guest checked in successfully'
        });
    } catch (error) {
        console.error('Check-in error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error'
        });
    }
});

// @desc    Check out guest
// @route   PUT /api/bookings/:id/checkout
// @access  Private (Admin/Manager/Staff)
router.put('/:id/checkout', protect, authorize('admin', 'manager', 'staff'), async (req, res) => {
    try {
        const booking = await Booking.findById(req.params.id);

        if (!booking) {
            return res.status(404).json({
                success: false,
                message: 'Booking not found'
            });
        }

        if (booking.status !== 'checked_in') {
            return res.status(400).json({
                success: false,
                message: 'Only checked-in guests can be checked out'
            });
        }

        // Update booking status
        booking.status = 'checked_out';
        booking.checkOutTime = new Date();
        booking.lastModifiedBy = req.user.id;

        // Update room status to cleaning
        await Room.findByIdAndUpdate(booking.room, { status: 'cleaning' });

        await booking.save();

        res.status(200).json({
            success: true,
            message: 'Guest checked out successfully'
        });
    } catch (error) {
        console.error('Check-out error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error'
        });
    }
});

// @desc    Get user's bookings
// @route   GET /api/bookings/user/my-bookings
// @access  Private
router.get('/user/my-bookings', protect, async (req, res) => {
    try {
        const bookings = await Booking.find({ guest: req.user.id })
            .populate('room', 'roomNumber roomType pricePerNight')
            .sort({ createdAt: -1 });

        res.status(200).json({
            success: true,
            count: bookings.length,
            data: bookings
        });
    } catch (error) {
        console.error('Get user bookings error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error'
        });
    }
});

// @desc    Get booking statistics
// @route   GET /api/bookings/stats/overview
// @access  Private (Admin/Manager)
router.get('/stats/overview', protect, authorize('admin', 'manager'), async (req, res) => {
    try {
        const today = new Date();
        const startOfMonth = new Date(today.getFullYear(), today.getMonth(), 1);
        const endOfMonth = new Date(today.getFullYear(), today.getMonth() + 1, 0);

        const stats = await Booking.aggregate([
            {
                $match: {
                    createdAt: { $gte: startOfMonth, $lte: endOfMonth }
                }
            },
            {
                $group: {
                    _id: '$status',
                    count: { $sum: 1 },
                    totalRevenue: { $sum: '$totalAmount' }
                }
            }
        ]);

        const totalBookings = await Booking.countDocuments();
        const totalRevenue = await Booking.aggregate([
            { $match: { status: { $in: ['confirmed', 'checked_in', 'checked_out'] } } },
            { $group: { _id: null, total: { $sum: '$totalAmount' } } }
        ]);

        res.status(200).json({
            success: true,
            data: {
                totalBookings,
                totalRevenue: totalRevenue[0]?.total || 0,
                monthlyStats: stats
            }
        });
    } catch (error) {
        console.error('Get booking stats error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error'
        });
    }
});

module.exports = router;

