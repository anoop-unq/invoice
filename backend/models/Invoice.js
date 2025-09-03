import mongoose from 'mongoose';

const invoiceSchema = new mongoose.Schema({
    invoiceNumber: {
        type: String,
        required: true,
        unique: true
    },
    poNumber: String,
    supplier: {
        name: String,
        id: String
    },
    amount: Number,
    issueDate: Date,
    dueDate: Date,
    status: {
        type: String,
        enum: ['pending', 'matched', 'unmatched', 'approved', 'paid', 'disputed'],
        default: 'pending'
    },
    items: [{
        description: String,
        quantity: Number,
        unitPrice: Number,
        total: Number
    }],
    matchConfidence: {
        type: Number,
        min: 0,
        max: 100
    },
    discrepancies: [{
        field: String,
        expected: mongoose.Schema.Types.Mixed,
        actual: mongoose.Schema.Types.Mixed
    }],
    processedAt: Date
});

export default mongoose.model('Invoice', invoiceSchema);