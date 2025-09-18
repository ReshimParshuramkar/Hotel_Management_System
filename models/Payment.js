const mongoose = require('mongoose');

const paymentSchema = new mongoose.Schema({
    paymentId: {
        type: String,
        required: true,
        unique: true
    },
    booking: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Booking',
        required: [true, 'Booking reference is required']
    },
    guest: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: [true, 'Guest information is required']
    },
    amount: {
        type: Number,
        required: [true, 'Payment amount is required'],
        min: [0, 'Amount cannot be negative']
    },
    currency: {
        type: String,
        default: 'USD',
        enum: ['USD', 'EUR', 'GBP', 'INR', 'CAD', 'AUD']
    },
    paymentMethod: {
        type: String,
        required: [true, 'Payment method is required'],
        enum: ['credit_card', 'debit_card', 'cash', 'bank_transfer', 'paypal', 'stripe', 'razorpay']
    },
    paymentStatus: {
        type: String,
        enum: ['pending', 'processing', 'completed', 'failed', 'cancelled', 'refunded'],
        default: 'pending'
    },
    transactionId: {
        type: String,
        unique: true,
        sparse: true
    },
    gatewayResponse: {
        type: mongoose.Schema.Types.Mixed
    },
    paymentDate: {
        type: Date,
        default: Date.now
    },
    description: {
        type: String,
        maxlength: [200, 'Description cannot exceed 200 characters']
    },
    receiptNumber: {
        type: String,
        unique: true,
        sparse: true
    },
    refundAmount: {
        type: Number,
        default: 0,
        min: [0, 'Refund amount cannot be negative']
    },
    refundDate: {
        type: Date
    },
    refundReason: {
        type: String
    },
    refundTransactionId: {
        type: String
    },
    billingAddress: {
        street: String,
        city: String,
        state: String,
        zipCode: String,
        country: String
    },
    cardDetails: {
        last4: String,
        brand: String,
        expiryMonth: Number,
        expiryYear: Number
    },
    fees: {
        processingFee: { type: Number, default: 0 },
        taxAmount: { type: Number, default: 0 },
        totalFees: { type: Number, default: 0 }
    },
    processedBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User'
    },
    notes: {
        type: String,
        maxlength: [500, 'Notes cannot exceed 500 characters']
    }
}, {
    timestamps: true
});

// Index for efficient queries
paymentSchema.index({ paymentId: 1 });
paymentSchema.index({ booking: 1 });
paymentSchema.index({ guest: 1 });
paymentSchema.index({ paymentStatus: 1 });
paymentSchema.index({ paymentDate: -1 });
paymentSchema.index({ transactionId: 1 });

// Generate payment ID before saving
paymentSchema.pre('save', async function(next) {
    if (!this.paymentId) {
        const count = await this.constructor.countDocuments();
        this.paymentId = `PAY${String(count + 1).padStart(6, '0')}`;
    }
    
    if (!this.receiptNumber && this.paymentStatus === 'completed') {
        const count = await this.constructor.countDocuments({ paymentStatus: 'completed' });
        this.receiptNumber = `RCP${String(count + 1).padStart(6, '0')}`;
    }
    
    next();
});

// Virtual for net amount (amount - fees)
paymentSchema.virtual('netAmount').get(function() {
    return this.amount - (this.fees.totalFees || 0);
});

// Method to check if payment is successful
paymentSchema.methods.isSuccessful = function() {
    return this.paymentStatus === 'completed';
};

// Method to check if payment can be refunded
paymentSchema.methods.canBeRefunded = function() {
    return this.paymentStatus === 'completed' && 
           this.refundAmount < this.amount &&
           this.paymentDate > new Date(Date.now() - 365 * 24 * 60 * 60 * 1000); // Within 1 year
};

module.exports = mongoose.model('Payment', paymentSchema);

