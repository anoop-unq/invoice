import express from 'express';
import {
    getInvoices,
    getInvoiceByNumber,
    updateInvoiceStatus
} from '../controllers/invoiceController.js';

const invoiceRouter = express.Router();

invoiceRouter.get('/', getInvoices);
invoiceRouter.get('/:invoiceNumber', getInvoiceByNumber);
invoiceRouter.patch('/:invoiceNumber/status', updateInvoiceStatus);

export default invoiceRouter;