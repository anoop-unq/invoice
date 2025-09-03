import PurchaseOrder from '../models/PurchaseOrder.js';

export const createPurchaseOrder = async (req, res) => {
    try {
        const poData = req.body;
        
        // Generate PO number if not provided
        if (!poData.poNumber) {
            const timestamp = new Date().getTime();
            poData.poNumber = `PO-${timestamp}-${Math.random().toString(36).substr(2, 3).toUpperCase()}`;
        }

        const purchaseOrder = new PurchaseOrder(poData);
        await purchaseOrder.save();

        res.status(201).json({
            success: true,
            message: 'Purchase order created successfully',
            purchaseOrder
        });
    } catch (error) {
        console.error('Create PO error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to create purchase order'
        });
    }
};

export const getPurchaseOrders = async (req, res) => {
    try {
        const { status, supplier, page = 1, limit = 10 } = req.query;
        
        const filter = {};
        if (status) filter.status = status;
        if (supplier) filter['supplier.name'] = new RegExp(supplier, 'i');

        const purchaseOrders = await PurchaseOrder.find(filter)
            .sort({ createdAt: -1 })
            .limit(limit * 1)
            .skip((page - 1) * limit);

        const total = await PurchaseOrder.countDocuments(filter);

        res.json({
            purchaseOrders,
            totalPages: Math.ceil(total / limit),
            currentPage: page,
            total
        });
    } catch (error) {
        console.error('Get POs error:', error);
        res.status(500).json({ message: 'Error fetching purchase orders' });
    }
};

export const getPurchaseOrderByNumber = async (req, res) => {
    try {
        const { poNumber } = req.params;
        const purchaseOrder = await PurchaseOrder.findOne({ poNumber });

        if (!purchaseOrder) {
            return res.status(404).json({ message: 'Purchase order not found' });
        }

        res.json(purchaseOrder);
    } catch (error) {
        console.error('Get PO error:', error);
        res.status(500).json({ message: 'Error fetching purchase order' });
    }
};

export const updatePurchaseOrderStatus = async (req, res) => {
    try {
        const { poNumber } = req.params;
        const { status } = req.body;

        const purchaseOrder = await PurchaseOrder.findOneAndUpdate(
            { poNumber },
            { status },
            { new: true, runValidators: true }
        );

        if (!purchaseOrder) {
            return res.status(404).json({ message: 'Purchase order not found' });
        }

        res.json({
            success: true,
            message: 'Purchase order status updated',
            purchaseOrder
        });
    } catch (error) {
        console.error('Update PO status error:', error);
        res.status(500).json({ message: 'Error updating purchase order status' });
    }
};