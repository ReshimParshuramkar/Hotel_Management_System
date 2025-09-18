const express = require('express');
const { body, validationResult } = require('express-validator');
const Room = require('../models/Room');
const Booking = require('../models/Booking');
const { protect, authorize } = require('../middleware/auth');

const router = express.Router();

// @desc    Get all rooms
// @route   GET /api/rooms
// @access  Public
router.get('/', async (req, res) => {
    try {
        const page = parseInt(req.query.page) || 1;
        const limit = parseInt(req.query.limit) || 10;
        const skip = (page - 1) * limit;

        // Build filter object
        const filter = { isActive: true };
        if (req.query.roomType) filter.roomType = req.query.roomType;
        if (req.query.status) filter.status = req.query.status;
        if (req.query.floor) filter.floor = parseInt(req.query.floor);
        if (req.query.minPrice) filter.pricePerNight = { $gte: parseInt(req.query.minPrice) };
        if (req.query.maxPrice) {
            filter.pricePerNight = { 
                ...filter.pricePerNight, 
                $lte: parseInt(req.query.maxPrice) 
            };
        }
        if (req.query.capacity) filter.capacity = { $gte: parseInt(req.query.capacity) };
        if (req.query.amenities) {
            const amenities = Array.isArray(req.query.amenities) 
                ? req.query.amenities 
                : [req.query.amenities];
            filter.amenities = { $in: amenities };
        }

        const rooms = await Room.find(filter)
            .sort({ roomNumber: 1 })
            .skip(skip)
            .limit(limit);

        const total = await Room.countDocuments(filter);

        res.status(200).json({
            success: true,
            count: rooms.length,
            total,
            page,
            pages: Math.ceil(total / limit),
            data: rooms
        });
    } catch (error) {
        console.error('Get rooms error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error'
        });
    }
});

// @desc    Get single room
// @route   GET /api/rooms/:id
// @access  Public
router.get('/:id', async (req, res) => {
    try {
        const room = await Room.findById(req.params.id);

        if (!room) {
            return res.status(404).json({
                success: false,
                message: 'Room not found'
            });
        }

        res.status(200).json({
            success: true,
            data: room
        });
    } catch (error) {
        console.error('Get room error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error'
        });
    }
});

// @desc    Create new room
// @route   POST /api/rooms
// @access  Private (Admin/Manager)
router.post('/', protect, authorize('admin', 'manager'), [
    body('roomNumber').trim().notEmpty().withMessage('Room number is required'),
    body('roomType').isIn(['single', 'double', 'suite', 'deluxe', 'presidential']).withMessage('Invalid room type'),
    body('floor').isInt({ min: 1, max: 50 }).withMessage('Floor must be between 1 and 50'),
    body('capacity').isInt({ min: 1, max: 10 }).withMessage('Capacity must be between 1 and 10'),
    body('pricePerNight').isFloat({ min: 0 }).withMessage('Price must be a positive number'),
    body('bedType').optional().isIn(['single', 'double', 'queen', 'king', 'twin']),
    body('size').optional().isFloat({ min: 10 }).withMessage('Room size must be at least 10 sqm')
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

        // Check if room number already exists
        const existingRoom = await Room.findOne({ roomNumber: req.body.roomNumber });
        if (existingRoom) {
            return res.status(400).json({
                success: false,
                message: 'Room number already exists'
            });
        }

        const room = await Room.create(req.body);

        res.status(201).json({
            success: true,
            data: room
        });
    } catch (error) {
        console.error('Create room error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error'
        });
    }
});

// @desc    Update room
// @route   PUT /api/rooms/:id
// @access  Private (Admin/Manager)
router.put('/:id', protect, authorize('admin', 'manager'), [
    body('roomType').optional().isIn(['single', 'double', 'suite', 'deluxe', 'presidential']),
    body('floor').optional().isInt({ min: 1, max: 50 }),
    body('capacity').optional().isInt({ min: 1, max: 10 }),
    body('pricePerNight').optional().isFloat({ min: 0 }),
    body('bedType').optional().isIn(['single', 'double', 'queen', 'king', 'twin']),
    body('size').optional().isFloat({ min: 10 })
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

        let room = await Room.findById(req.params.id);

        if (!room) {
            return res.status(404).json({
                success: false,
                message: 'Room not found'
            });
        }

        // Check if room number is being changed and if it already exists
        if (req.body.roomNumber && req.body.roomNumber !== room.roomNumber) {
            const existingRoom = await Room.findOne({ roomNumber: req.body.roomNumber });
            if (existingRoom) {
                return res.status(400).json({
                    success: false,
                    message: 'Room number already exists'
                });
            }
        }

        room = await Room.findByIdAndUpdate(req.params.id, req.body, {
            new: true,
            runValidators: true
        });

        res.status(200).json({
            success: true,
            data: room
        });
    } catch (error) {
        console.error('Update room error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error'
        });
    }
});

// @desc    Delete room
// @route   DELETE /api/rooms/:id
// @access  Private (Admin)
router.delete('/:id', protect, authorize('admin'), async (req, res) => {
    try {
        const room = await Room.findById(req.params.id);

        if (!room) {
            return res.status(404).json({
                success: false,
                message: 'Room not found'
            });
        }

        // Check if room has active bookings
        const activeBookings = await Booking.find({
            room: req.params.id,
            status: { $in: ['confirmed', 'checked_in'] }
        });

        if (activeBookings.length > 0) {
            return res.status(400).json({
                success: false,
                message: 'Cannot delete room with active bookings'
            });
        }

        // Soft delete by setting isActive to false
        room.isActive = false;
        await room.save();

        res.status(200).json({
            success: true,
            message: 'Room deleted successfully'
        });
    } catch (error) {
        console.error('Delete room error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error'
        });
    }
});

// @desc    Check room availability
// @route   GET /api/rooms/availability
// @access  Public
router.get('/availability/check', async (req, res) => {
    try {
        const { checkIn, checkOut, roomType, capacity } = req.query;

        if (!checkIn || !checkOut) {
            return res.status(400).json({
                success: false,
                message: 'Check-in and check-out dates are required'
            });
        }

        const checkInDate = new Date(checkIn);
        const checkOutDate = new Date(checkOut);

        if (checkInDate >= checkOutDate) {
            return res.status(400).json({
                success: false,
                message: 'Check-out date must be after check-in date'
            });
        }

        // Build room filter
        const roomFilter = { 
            isActive: true, 
            status: 'available' 
        };
        if (roomType) roomFilter.roomType = roomType;
        if (capacity) roomFilter.capacity = { $gte: parseInt(capacity) };

        // Find rooms that match the criteria
        const availableRooms = await Room.find(roomFilter);

        // Check for overlapping bookings
        const overlappingBookings = await Booking.find({
            status: { $in: ['confirmed', 'checked_in'] },
            $or: [
                {
                    checkIn: { $lt: checkOutDate },
                    checkOut: { $gt: checkInDate }
                }
            ]
        }).select('room');

        const occupiedRoomIds = overlappingBookings.map(booking => booking.room.toString());
        const trulyAvailableRooms = availableRooms.filter(room => 
            !occupiedRoomIds.includes(room._id.toString())
        );

        res.status(200).json({
            success: true,
            count: trulyAvailableRooms.length,
            data: trulyAvailableRooms
        });
    } catch (error) {
        console.error('Check availability error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error'
        });
    }
});

// @desc    Update room status
// @route   PUT /api/rooms/:id/status
// @access  Private (Admin/Manager/Staff)
router.put('/:id/status', protect, authorize('admin', 'manager', 'staff'), [
    body('status').isIn(['available', 'occupied', 'maintenance', 'cleaning', 'reserved']).withMessage('Invalid status')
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

        const room = await Room.findById(req.params.id);

        if (!room) {
            return res.status(404).json({
                success: false,
                message: 'Room not found'
            });
        }

        room.status = req.body.status;
        
        // Update last cleaned date if status is set to available
        if (req.body.status === 'available') {
            room.lastCleaned = new Date();
        }

        await room.save();

        res.status(200).json({
            success: true,
            message: 'Room status updated successfully',
            data: room
        });
    } catch (error) {
        console.error('Update room status error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error'
        });
    }
});

// @desc    Add maintenance note
// @route   POST /api/rooms/:id/maintenance
// @access  Private (Admin/Manager/Staff)
router.post('/:id/maintenance', protect, authorize('admin', 'manager', 'staff'), [
    body('note').trim().notEmpty().withMessage('Maintenance note is required')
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

        const room = await Room.findById(req.params.id);

        if (!room) {
            return res.status(404).json({
                success: false,
                message: 'Room not found'
            });
        }

        room.maintenanceNotes.push({
            note: req.body.note,
            reportedBy: req.user.id
        });

        await room.save();

        res.status(200).json({
            success: true,
            message: 'Maintenance note added successfully',
            data: room
        });
    } catch (error) {
        console.error('Add maintenance note error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error'
        });
    }
});

// @desc    Get room statistics
// @route   GET /api/rooms/stats/overview
// @access  Private (Admin/Manager)
router.get('/stats/overview', protect, authorize('admin', 'manager'), async (req, res) => {
    try {
        const totalRooms = await Room.countDocuments({ isActive: true });
        const availableRooms = await Room.countDocuments({ isActive: true, status: 'available' });
        const occupiedRooms = await Room.countDocuments({ isActive: true, status: 'occupied' });
        const maintenanceRooms = await Room.countDocuments({ isActive: true, status: 'maintenance' });

        const roomTypeStats = await Room.aggregate([
            { $match: { isActive: true } },
            { $group: { _id: '$roomType', count: { $sum: 1 } } }
        ]);

        const floorStats = await Room.aggregate([
            { $match: { isActive: true } },
            { $group: { _id: '$floor', count: { $sum: 1 } } },
            { $sort: { _id: 1 } }
        ]);

        res.status(200).json({
            success: true,
            data: {
                totalRooms,
                availableRooms,
                occupiedRooms,
                maintenanceRooms,
                roomTypeStats,
                floorStats
            }
        });
    } catch (error) {
        console.error('Get room stats error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error'
        });
    }
});

module.exports = router;

