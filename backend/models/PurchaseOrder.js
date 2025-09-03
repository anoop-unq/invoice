import mongoose from 'mongoose';

const purchaseOrderSchema = new mongoose.Schema({
    poNumber: {
        type: String,
        required: true,
        unique: true
    },
    supplier: {
        name: String,
        id: String,
        email: String
    },
    items: [{
        description: String,
        quantity: Number,
        unitPrice: Number,
        total: Number
    }],
    totalAmount: Number,
    status: {
        type: String,
        enum: ['draft', 'approved', 'ordered', 'received', 'cancelled'],
        default: 'draft'
    },
    createdBy: String,
    createdAt: {
        type: Date,
        default: Date.now
    },
    expectedDelivery: Date,
    receivedDate: Date
});

export default mongoose.model('PurchaseOrder', purchaseOrderSchema);