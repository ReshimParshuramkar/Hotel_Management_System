const mongoose = require('mongoose');

const roomSchema = new mongoose.Schema({
    roomNumber: {
        type: String,
        required: [true, 'Room number is required'],
        unique: true,
        trim: true
    },
    roomType: {
        type: String,
        required: [true, 'Room type is required'],
        enum: ['single', 'double', 'suite', 'deluxe', 'presidential'],
        default: 'single'
    },
    floor: {
        type: Number,
        required: [true, 'Floor number is required'],
        min: 1,
        max: 50
    },
    capacity: {
        type: Number,
        required: [true, 'Room capacity is required'],
        min: 1,
        max: 10
    },
    pricePerNight: {
        type: Number,
        required: [true, 'Price per night is required'],
        min: 0
    },
    amenities: [{
        type: String,
        enum: [
            'wifi', 'tv', 'ac', 'minibar', 'balcony', 'ocean_view', 
            'mountain_view', 'city_view', 'kitchen', 'jacuzzi', 
            'room_service', 'laundry', 'parking', 'gym_access'
        ]
    }],
    status: {
        type: String,
        enum: ['available', 'occupied', 'maintenance', 'cleaning', 'reserved'],
        default: 'available'
    },
    description: {
        type: String,
        maxlength: 500
    },
    images: [{
        url: String,
        alt: String,
        isPrimary: { type: Boolean, default: false }
    }],
    size: {
        type: Number,
        min: 10 // sqm
    },
    bedType: {
        type: String,
        enum: ['single', 'double', 'queen', 'king', 'twin'],
        default: 'single'
    },
    smokingAllowed: {
        type: Boolean,
        default: false
    },
    petFriendly: {
        type: Boolean,
        default: false
    },
    isActive: {
        type: Boolean,
        default: true
    },
    lastCleaned: {
        type: Date,
        default: Date.now
    },
    maintenanceNotes: [{
        note: String,
        date: { type: Date, default: Date.now },
        reportedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' }
    }]
}, {
    timestamps: true
});

// Indexes
roomSchema.index({ roomNumber: 1 });
roomSchema.index({ roomType: 1 });
roomSchema.index({ status: 1 });
roomSchema.index({ floor: 1 });

// Virtual for availability
roomSchema.virtual('isAvailable').get(function () {
    return this.status === 'available' && this.isActive;
});

// Optional: Real-time booking availability check
roomSchema.methods.isAvailableForBooking = function () {
    return this.status === 'available' && this.isActive;
};

module.exports = mongoose.model('Room', roomSchema);
