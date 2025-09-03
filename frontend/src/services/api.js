import axios from 'axios';

const API_BASE_URL = 'https://invoice-xhxt.onrender.com/api'

const api = axios.create({
    baseURL: API_BASE_URL,
    headers: {
        'Content-Type': 'application/json',
    },
});

// Invoice endpoints
export const processInvoice = (data) => api.post('/reconciliation/process-invoice', data);
export const getReconciliationStats = () => api.get('/reconciliation/stats');
export const getInvoices = (query = '') => api.get(`/invoices?${query}`);

// Procurement endpoints
export const createPurchaseOrder = (data) => api.post('/procurement/purchase-orders', data);
export const getPurchaseOrders = (query = '') => api.get(`/procurement/purchase-orders?${query}`);

export default api;