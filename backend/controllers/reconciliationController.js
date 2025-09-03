import PurchaseOrder from '../models/PurchaseOrder.js';
import Invoice from '../models/Invoice.js';

// Mock OCR service (would integrate with Google Cloud Vision/Amazon Textract)
const mockOCRService = {
    extractInvoiceData: async (invoiceImage) => {
        // Simulate OCR processing
        return {
            invoiceNumber: `INV-${Math.random().toString(36).substr(2, 9).toUpperCase()}`,
            supplier: 'Mock Supplier Inc.',
            amount: Math.random() * 1000 + 100,
            items: [
                { description: 'Office Supplies', quantity: 10, unitPrice: 25.99 }
            ],
            confidence: 85 + Math.random() * 15
        };
    }
};

// Matching engine
const matchInvoiceWithPO = async (invoiceData) => {
    const { invoiceNumber, supplier, amount, items } = invoiceData;
    
    // Find matching PO
    const matchingPO = await PurchaseOrder.findOne({
        'supplier.name': new RegExp(supplier, 'i'),
        status: { $in: ['ordered', 'received'] }
    });

    if (!matchingPO) {
        return {
            matched: false,
            confidence: 0,
            discrepancies: [{ field: 'supplier', expected: 'Any', actual: supplier }]
        };
    }

    // Calculate matching confidence
    let confidence = 70; // Base confidence
    const discrepancies = [];

    // Amount matching
    const amountDiff = Math.abs(amount - matchingPO.totalAmount);
    const amountTolerance = matchingPO.totalAmount * 0.05; // 5% tolerance
    
    if (amountDiff > amountTolerance) {
        confidence -= 20;
        discrepancies.push({
            field: 'amount',
            expected: matchingPO.totalAmount,
            actual: amount
        });
    }

    // Item matching (simplified)
    if (items.length !== matchingPO.items.length) {
        confidence -= 15;
        discrepancies.push({
            field: 'item_count',
            expected: matchingPO.items.length,
            actual: items.length
        });
    }

    return {
        matched: confidence > 75,
        confidence,
        poNumber: matchingPO.poNumber,
        discrepancies
    };
};

export const processInvoice = async (req, res) => {
    try {
        const { invoiceImage, fileName } = req.body;

        // Step 1: Extract data from invoice using OCR
        const extractedData = await mockOCRService.extractInvoiceData(invoiceImage);

        // Step 2: Match with purchase orders
        const matchResult = await matchInvoiceWithPO(extractedData);

        // Step 3: Save invoice with matching results
        const invoice = new Invoice({
            ...extractedData,
            status: matchResult.matched ? 'matched' : 'unmatched',
            matchConfidence: matchResult.confidence,
            discrepancies: matchResult.discrepancies,
            poNumber: matchResult.poNumber,
            processedAt: new Date()
        });

        await invoice.save();

        res.json({
            success: true,
            invoice: invoice,
            matchResult: matchResult
        });

    } catch (error) {
        console.error('Invoice processing error:', error);
        res.status(500).json({ 
            success: false, 
            message: 'Failed to process invoice' 
        });
    }
};

export const getReconciliationStats = async (req, res) => {
    try {
        const totalInvoices = await Invoice.countDocuments();
        const matchedInvoices = await Invoice.countDocuments({ status: 'matched' });
        const avgProcessingTime = await Invoice.aggregate([
            {
                $group: {
                    _id: null,
                    avgTime: { $avg: { $subtract: ['$processedAt', '$createdAt'] } }
                }
            }
        ]);

        res.json({
            totalInvoices,
            matchedInvoices,
            matchRate: totalInvoices > 0 ? (matchedInvoices / totalInvoices) * 100 : 0,
            avgProcessingTime: avgProcessingTime[0]?.avgTime || 0
        });

    } catch (error) {
        console.error('Stats error:', error);
        res.status(500).json({ message: 'Error fetching statistics' });
    }
};