import express from 'express';
import {
    createPurchaseOrder,
    getPurchaseOrders,
    getPurchaseOrderByNumber,
    updatePurchaseOrderStatus
} from '../controllers/procurementController.js';

const procurementRouter = express.Router();

procurementRouter.post('/purchase-orders', createPurchaseOrder);
procurementRouter.get('/purchase-orders', getPurchaseOrders);
procurementRouter.get('/purchase-orders/:poNumber', getPurchaseOrderByNumber);
procurementRouter.patch('/purchase-orders/:poNumber/status', updatePurchaseOrderStatus);

export default procurementRouter;