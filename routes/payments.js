const express = require('express');
const { body, validationResult } = require('express-validator');
const Payment = require('../models/Payment');
const Booking = require('../models/Booking');
const { protect, authorize } = require('../middleware/auth');

const router = express.Router();

// Put specific routes before any routes with parameters like /:id to avoid conflicts

// @desc    Get user's payments
// @route   GET /api/payments/user/my-payments
// @access  Private
router.get('/user/my-payments', protect, async (req, res) => {
    try {
        const payments = await Payment.find({ guest: req.user.id })
            .populate('booking', 'bookingNumber checkIn checkOut totalAmount')
            .sort({ paymentDate: -1 });

        res.status(200).json({
            success: true,
            count: payments.length,
            data: payments
        });
    } catch (error) {
        console.error('Get user payments error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error'
        });
    }
});

// @desc    Get payment statistics
// @route   GET /api/payments/stats/overview
// @access  Private (Admin/Manager)
router.get('/stats/overview', protect, authorize('admin', 'manager'), async (req, res) => {
    try {
        const today = new Date();
        const startOfMonth = new Date(today.getFullYear(), today.getMonth(), 1);
        const endOfMonth = new Date(today.getFullYear(), today.getMonth() + 1, 0);

        const totalRevenueAgg = await Payment.aggregate([
            { $match: { paymentStatus: 'completed' } },
            { $group: { _id: null, total: { $sum: '$amount' } } }
        ]);
        const totalRevenue = totalRevenueAgg[0]?.total || 0;

        const monthlyRevenueAgg = await Payment.aggregate([
            {
                $match: {
                    paymentStatus: 'completed',
                    paymentDate: { $gte: startOfMonth, $lte: endOfMonth }
                }
            },
            { $group: { _id: null, total: { $sum: '$amount' } } }
        ]);
        const monthlyRevenue = monthlyRevenueAgg[0]?.total || 0;

        const paymentMethodStats = await Payment.aggregate([
            { $match: { paymentStatus: 'completed' } },
            { $group: { _id: '$paymentMethod', count: { $sum: 1 }, total: { $sum: '$amount' } } }
        ]);

        const thirtyDaysAgo = new Date(today.getTime() - 30 * 24 * 60 * 60 * 1000);
        const dailyRevenue = await Payment.aggregate([
            {
                $match: {
                    paymentStatus: 'completed',
                    paymentDate: { $gte: thirtyDaysAgo }
                }
            },
            {
                $group: {
                    _id: { $dateToString: { format: '%Y-%m-%d', date: '$paymentDate' } },
                    total: { $sum: '$amount' }
                }
            },
            { $sort: { _id: 1 } }
        ]);

        res.status(200).json({
            success: true,
            data: {
                totalRevenue,
                monthlyRevenue,
                paymentMethodStats,
                dailyRevenue
            }
        });
    } catch (error) {
        console.error('Get payment stats error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error'
        });
    }
});

// @desc    Get all payments
// @route   GET /api/payments
// @access  Private (Admin/Manager)
router.get('/', protect, authorize('admin', 'manager'), async (req, res) => {
    try {
        const page = parseInt(req.query.page) || 1;
        const limit = parseInt(req.query.limit) || 10;
        const skip = (page - 1) * limit;

        // Build filter object
        const filter = {};
        if (req.query.paymentStatus) {
            filter.paymentStatus = req.query.paymentStatus;
        }
        if (req.query.paymentMethod) {
            filter.paymentMethod = req.query.paymentMethod;
        }
        if (req.query.dateFrom) {
            // ensure valid date
            const df = new Date(req.query.dateFrom);
            if (!isNaN(df)) {
                filter.paymentDate = { ...(filter.paymentDate || {}), $gte: df };
            }
        }
        if (req.query.dateTo) {
            const dt = new Date(req.query.dateTo);
            if (!isNaN(dt)) {
                filter.paymentDate = { ...(filter.paymentDate || {}), $lte: dt };
            }
        }

        const payments = await Payment.find(filter)
            .populate('booking', 'bookingNumber checkIn checkOut totalAmount')
            .populate('guest', 'firstName lastName email')
            .populate('processedBy', 'firstName lastName')
            .sort({ paymentDate: -1 })
            .skip(skip)
            .limit(limit);

        const total = await Payment.countDocuments(filter);

        res.status(200).json({
            success: true,
            count: payments.length,
            total,
            page,
            pages: Math.ceil(total / limit),
            data: payments
        });
    } catch (error) {
        console.error('Get payments error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error'
        });
    }
});

// @desc    Create new payment
// @route   POST /api/payments
// @access  Private
router.post('/', protect, [
    body('booking').isMongoId().withMessage('Valid booking ID is required'),
    body('amount').isFloat({ min: 0 }).withMessage('Amount must be a positive number'),
    body('paymentMethod')
        .isIn(['credit_card', 'debit_card', 'cash', 'bank_transfer', 'paypal', 'stripe', 'razorpay'])
        .withMessage('Invalid payment method'),
    body('currency').optional().isIn(['USD', 'EUR', 'GBP', 'INR', 'CAD', 'AUD']).withMessage('Invalid currency')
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

        const { booking, amount, paymentMethod, currency, description, cardDetails } = req.body;

        // Check if booking exists
        const bookingData = await Booking.findById(booking);
        if (!bookingData) {
            return res.status(404).json({
                success: false,
                message: 'Booking not found'
            });
        }

        // Check if user can make payment for this booking
        if (req.user.role === 'guest' && bookingData.guest.toString() !== req.user.id) {
            return res.status(403).json({
                success: false,
                message: 'Not authorized to make payment for this booking'
            });
        }

        // Check if amount is valid
        if (amount > bookingData.totalAmount) {
            return res.status(400).json({
                success: false,
                message: 'Payment amount cannot exceed booking total'
            });
        }

        // Create payment
        const payment = await Payment.create({
            booking,
            guest: bookingData.guest,
            amount,
            currency: currency || 'USD',
            paymentMethod,
            description,
            cardDetails,
            processedBy: req.user.id
        });

        // Update booking payment status
        const totalPaidAgg = await Payment.aggregate([
            { $match: { booking: booking, paymentStatus: 'completed' } },
            { $group: { _id: null, total: { $sum: '$amount' } } }
        ]);
        const paidAmount = totalPaidAgg[0]?.total || 0;
        let newBookingPaymentStatus = 'pending';
        if (paidAmount >= bookingData.totalAmount) {
            newBookingPaymentStatus = 'paid';
        } else if (paidAmount > 0) {
            newBookingPaymentStatus = 'partial';
        }

        await Booking.findByIdAndUpdate(booking, { paymentStatus: newBookingPaymentStatus });

        // Populate payment data before sending back
        await payment.populate([
            { path: 'booking', select: 'bookingNumber checkIn checkOut totalAmount' },
            { path: 'guest', select: 'firstName lastName email' }
        ]);

        res.status(201).json({
            success: true,
            data: payment
        });
    } catch (error) {
        console.error('Create payment error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error'
        });
    }
});

// @desc    Update payment status
// @route   PUT /api/payments/:id/status
// @access  Private (Admin/Manager/Staff)
router.put('/:id/status', protect, authorize('admin', 'manager', 'staff'), [
    body('paymentStatus')
        .isIn(['pending', 'processing', 'completed', 'failed', 'cancelled', 'refunded'])
        .withMessage('Invalid payment status'),
    body('transactionId').optional().isString(),
    body('gatewayResponse').optional().isObject()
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

        const payment = await Payment.findById(req.params.id);
        if (!payment) {
            return res.status(404).json({
                success: false,
                message: 'Payment not found'
            });
        }

        payment.paymentStatus = req.body.paymentStatus;
        if (req.body.transactionId) payment.transactionId = req.body.transactionId;
        if (req.body.gatewayResponse) payment.gatewayResponse = req.body.gatewayResponse;
        if (req.body.paymentStatus === 'completed') {
            payment.paymentDate = new Date();
        }

        await payment.save();

        // If completed, update booking paymentStatus
        if (req.body.paymentStatus === 'completed') {
            const bookingData = await Booking.findById(payment.booking);
            // It’s good to check bookingData exists
            if (bookingData) {
                const totalPaidAgg = await Payment.aggregate([
                    { $match: { booking: payment.booking, paymentStatus: 'completed' } },
                    { $group: { _id: null, total: { $sum: '$amount' } } }
                ]);
                const paidAmount = totalPaidAgg[0]?.total || 0;

                let bookingPaymentStatus = 'pending';
                if (paidAmount >= bookingData.totalAmount) {
                    bookingPaymentStatus = 'paid';
                } else if (paidAmount > 0) {
                    bookingPaymentStatus = 'partial';
                }

                await Booking.findByIdAndUpdate(payment.booking, { paymentStatus: bookingPaymentStatus });
            }
        }

        res.status(200).json({
            success: true,
            message: 'Payment status updated successfully',
            data: payment
        });
    } catch (error) {
        console.error('Update payment status error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error'
        });
    }
});

// @desc    Process refund
// @route   POST /api/payments/:id/refund
// @access  Private (Admin/Manager)
router.post('/:id/refund', protect, authorize('admin', 'manager'), [
    body('refundAmount').isFloat({ min: 0 }).withMessage('Refund amount must be a positive number'),
    body('refundReason').trim().notEmpty().withMessage('Refund reason is required')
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

        const payment = await Payment.findById(req.params.id);

        if (!payment) {
            return res.status(404).json({
                success: false,
                message: 'Payment not found'
            });
        }

        // Assuming canBeRefunded is a method on your Payment schema
        if (typeof payment.canBeRefunded !== 'function' || !payment.canBeRefunded()) {
            return res.status(400).json({
                success: false,
                message: 'Payment cannot be refunded'
            });
        }

        if (req.body.refundAmount > payment.amount) {
            return res.status(400).json({
                success: false,
                message: 'Refund amount cannot exceed payment amount'
            });
        }

        payment.refundAmount = req.body.refundAmount;
        payment.refundDate = new Date();
        payment.refundReason = req.body.refundReason;
        payment.paymentStatus = 'refunded';

        await payment.save();

        res.status(200).json({
            success: true,
            message: 'Refund processed successfully',
            data: payment
        });
    } catch (error) {
        console.error('Process refund error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error'
        });
    }
});

// @desc    Get single payment
// @route   GET /api/payments/:id
// @access  Private
router.get('/:id', protect, async (req, res) => {
    try {
        const payment = await Payment.findById(req.params.id)
            .populate('booking', 'bookingNumber checkIn checkOut totalAmount')
            .populate('guest', 'firstName lastName email')
            .populate('processedBy', 'firstName lastName');

        if (!payment) {
            return res.status(404).json({
                success: false,
                message: 'Payment not found'
            });
        }

        if (req.user.role === 'guest' && payment.guest._id.toString() !== req.user.id) {
            return res.status(403).json({
                success: false,
                message: 'Not authorized to access this payment'
            });
        }

        res.status(200).json({
            success: true,
            data: payment
        });
    } catch (error) {
        console.error('Get payment error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error'
        });
    }
});

module.exports = router;