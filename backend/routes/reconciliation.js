import express from 'express';
import { processInvoice, getReconciliationStats } from '../controllers/reconciliationController.js';

const reconciliationRouter = express.Router();

reconciliationRouter.post('/process-invoice', processInvoice);
reconciliationRouter.get('/stats', getReconciliationStats);

export default reconciliationRouter;