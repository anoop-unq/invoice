import Invoice from '../models/Invoice.js';

export const getInvoices = async (req, res) => {
    try {
        const { status, supplier, page = 1, limit = 10 } = req.query;
        
        const filter = {};
        if (status) filter.status = status;
        if (supplier) filter['supplier.name'] = new RegExp(supplier, 'i');

        const invoices = await Invoice.find(filter)
            .sort({ processedAt: -1 })
            .limit(limit * 1)
            .skip((page - 1) * limit);

        const total = await Invoice.countDocuments(filter);

        res.json({
            invoices,
            totalPages: Math.ceil(total / limit),
            currentPage: page,
            total
        });
    } catch (error) {
        console.error('Get invoices error:', error);
        res.status(500).json({ message: 'Error fetching invoices' });
    }
};

export const getInvoiceByNumber = async (req, res) => {
    try {
        const { invoiceNumber } = req.params;
        const invoice = await Invoice.findOne({ invoiceNumber });

        if (!invoice) {
            return res.status(404).json({ message: 'Invoice not found' });
        }

        res.json(invoice);
    } catch (error) {
        console.error('Get invoice error:', error);
        res.status(500).json({ message: 'Error fetching invoice' });
    }
};

export const updateInvoiceStatus = async (req, res) => {
    try {
        const { invoiceNumber } = req.params;
        const { status } = req.body;

        const invoice = await Invoice.findOneAndUpdate(
            { invoiceNumber },
            { status },
            { new: true, runValidators: true }
        );

        if (!invoice) {
            return res.status(404).json({ message: 'Invoice not found' });
        }

        res.json({
            success: true,
            message: 'Invoice status updated',
            invoice
        });
    } catch (error) {
        console.error('Update invoice status error:', error);
        res.status(500).json({ message: 'Error updating invoice status' });
    }
};