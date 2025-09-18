const mongoose = require('mongoose');

const bookingSchema = new mongoose.Schema({
    bookingNumber: {
        type: String,
        required: true,
        unique: true
    },
    guest: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: [true, 'Guest information is required']
    },
    room: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Room',
        required: [true, 'Room is required']
    },
    checkIn: {
        type: Date,
        required: [true, 'Check-in date is required'],
        validate: {
            validator: function(value) {
                return value > new Date();
            },
            message: 'Check-in date must be in the future'
        }
    },
    checkOut: {
        type: Date,
        required: [true, 'Check-out date is required'],
        validate: {
            validator: function(value) {
                return value > this.checkIn;
            },
            message: 'Check-out date must be after check-in date'
        }
    },
    numberOfGuests: {
        adults: {
            type: Number,
            required: true,
            min: [1, 'At least 1 adult is required'],
            max: [10, 'Cannot exceed 10 adults']
        },
        children: {
            type: Number,
            default: 0,
            min: [0, 'Children count cannot be negative'],
            max: [5, 'Cannot exceed 5 children']
        },
        infants: {
            type: Number,
            default: 0,
            min: [0, 'Infants count cannot be negative'],
            max: [2, 'Cannot exceed 2 infants']
        }
    },
    totalAmount: {
        type: Number,
        required: true,
        min: [0, 'Total amount cannot be negative']
    },
    status: {
        type: String,
        enum: ['pending', 'confirmed', 'checked_in', 'checked_out', 'cancelled', 'no_show'],
        default: 'pending'
    },
    paymentStatus: {
        type: String,
        enum: ['pending', 'partial', 'paid', 'refunded'],
        default: 'pending'
    },
    specialRequests: {
        type: String,
        maxlength: [500, 'Special requests cannot exceed 500 characters']
    },
    notes: {
        type: String,
        maxlength: [1000, 'Notes cannot exceed 1000 characters']
    },
    source: {
        type: String,
        enum: ['website', 'phone', 'walk_in', 'travel_agent', 'online_booking'],
        default: 'website'
    },
    cancellationPolicy: {
        type: String,
        enum: ['free_cancellation', 'partial_refund', 'no_refund'],
        default: 'free_cancellation'
    },
    cancellationDate: {
        type: Date
    },
    cancellationReason: {
        type: String
    },
    refundAmount: {
        type: Number,
        default: 0
    },
    checkInTime: {
        type: Date
    },
    checkOutTime: {
        type: Date
    },
    createdBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    lastModifiedBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User'
    }
}, {
    timestamps: true
});

// Index for efficient queries
bookingSchema.index({ bookingNumber: 1 });
bookingSchema.index({ guest: 1 });
bookingSchema.index({ room: 1 });
bookingSchema.index({ checkIn: 1, checkOut: 1 });
bookingSchema.index({ status: 1 });
bookingSchema.index({ createdAt: -1 });

// Generate booking number before saving
bookingSchema.pre('save', async function(next) {
    if (!this.bookingNumber) {
        const count = await this.constructor.countDocuments();
        this.bookingNumber = `BK${String(count + 1).padStart(6, '0')}`;
    }
    next();
});

// Virtual for total number of guests
bookingSchema.virtual('totalGuests').get(function() {
    return this.numberOfGuests.adults + this.numberOfGuests.children + this.numberOfGuests.infants;
});

// Virtual for number of nights
bookingSchema.virtual('numberOfNights').get(function() {
    const diffTime = Math.abs(this.checkOut - this.checkIn);
    return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
});

// Method to check if booking is active
bookingSchema.methods.isActive = function() {
    const now = new Date();
    return this.status === 'confirmed' || 
           this.status === 'checked_in' ||
           (this.status === 'pending' && this.checkIn > now);
};

// Method to check if booking can be cancelled
bookingSchema.methods.canBeCancelled = function() {
    const now = new Date();
    const hoursUntilCheckIn = (this.checkIn - now) / (1000 * 60 * 60);
    
    if (this.status === 'cancelled' || this.status === 'checked_out') {
        return false;
    }
    
    if (this.cancellationPolicy === 'no_refund') {
        return hoursUntilCheckIn > 24;
    }
    
    return true;
};

module.exports = mongoose.model('Booking', bookingSchema);

