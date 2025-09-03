import React, { useState } from 'react';
import api from '../services/api';

const CreatePurchaseOrder = ({ onCreated }) => {
    const [formData, setFormData] = useState({
        supplier: { name: '', email: '' },
        items: [{ description: '', quantity: 1, unitPrice: 0 }],
        expectedDelivery: ''
    });
    const [submitting, setSubmitting] = useState(false);
    const [message, setMessage] = useState('');

    const handleInputChange = (e) => {
        const { name, value } = e.target;
        if (name.startsWith('supplier.')) {
            const field = name.split('.')[1];
            setFormData(prev => ({
                ...prev,
                supplier: { ...prev.supplier, [field]: value }
            }));
        } else {
            setFormData(prev => ({ ...prev, [name]: value }));
        }
    };

    const handleItemChange = (index, field, value) => {
        const newItems = [...formData.items];
        newItems[index][field] = field === 'quantity' || field === 'unitPrice' ? Number(value) : value;
        
        // Calculate total if needed
        if (field === 'quantity' || field === 'unitPrice') {
            newItems[index].total = newItems[index].quantity * newItems[index].unitPrice;
        }
        
        setFormData(prev => ({ ...prev, items: newItems }));
    };

    const addItem = () => {
        setFormData(prev => ({
            ...prev,
            items: [...prev.items, { description: '', quantity: 1, unitPrice: 0, total: 0 }]
        }));
    };

    const removeItem = (index) => {
        if (formData.items.length > 1) {
            setFormData(prev => ({
                ...prev,
                items: prev.items.filter((_, i) => i !== index)
            }));
        }
    };

    const calculateTotal = () => {
        return formData.items.reduce((sum, item) => sum + (item.quantity * item.unitPrice), 0);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setSubmitting(true);
        setMessage('');

        try {
            const totalAmount = calculateTotal();
            const poData = {
                ...formData,
                totalAmount,
                items: formData.items.map(item => ({
                    ...item,
                    total: item.quantity * item.unitPrice
                }))
            };

            const response = await api.post('/procurement/purchase-orders', poData);
            
            setMessage('Purchase order created successfully!');
            setFormData({
                supplier: { name: '', email: '' },
                items: [{ description: '', quantity: 1, unitPrice: 0 }],
                expectedDelivery: ''
            });
            
            if (onCreated) onCreated();
        } catch (error) {
            setMessage('Error creating purchase order: ' + (error.response?.data?.message || error.message));
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <div style={{ marginBottom: '30px', padding: '20px', border: '1px solid #ddd' }}>
            <h2>Create Purchase Order</h2>
            
            <form onSubmit={handleSubmit}>
                <div style={{ marginBottom: '15px' }}>
                    <h3>Supplier Information</h3>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                        <div>
                            <label>Supplier Name:</label>
                            <input
                                type="text"
                                name="supplier.name"
                                value={formData.supplier.name}
                                onChange={handleInputChange}
                                required
                                style={{ width: '100%', padding: '8px' }}
                            />
                        </div>
                        <div>
                            <label>Supplier Email:</label>
                            <input
                                type="email"
                                name="supplier.email"
                                value={formData.supplier.email}
                                onChange={handleInputChange}
                                style={{ width: '100%', padding: '8px' }}
                            />
                        </div>
                    </div>
                </div>

                <div style={{ marginBottom: '15px' }}>
                    <h3>Items</h3>
                    {formData.items.map((item, index) => (
                        <div key={index} style={{ 
                            padding: '10px', 
                            border: '1px solid #eee', 
                            marginBottom: '10px',
                            display: 'grid',
                            gridTemplateColumns: '3fr 1fr 1fr 1fr auto',
                            gap: '10px',
                            alignItems: 'end'
                        }}>
                            <div>
                                <label>Description:</label>
                                <input
                                    type="text"
                                    value={item.description}
                                    onChange={(e) => handleItemChange(index, 'description', e.target.value)}
                                    required
                                    style={{ width: '100%', padding: '8px' }}
                                />
                            </div>
                            <div>
                                <label>Quantity:</label>
                                <input
                                    type="number"
                                    min="1"
                                    value={item.quantity}
                                    onChange={(e) => handleItemChange(index, 'quantity', e.target.value)}
                                    required
                                    style={{ width: '100%', padding: '8px' }}
                                />
                            </div>
                            <div>
                                <label>Unit Price:</label>
                                <input
                                    type="number"
                                    min="0"
                                    step="0.01"
                                    value={item.unitPrice}
                                    onChange={(e) => handleItemChange(index, 'unitPrice', e.target.value)}
                                    required
                                    style={{ width: '100%', padding: '8px' }}
                                />
                            </div>
                            <div>
                                <label>Total:</label>
                                <div style={{ padding: '8px', background: '#f5f5f5' }}>
                                    ${(item.quantity * item.unitPrice).toFixed(2)}
                                </div>
                            </div>
                            <button
                                type="button"
                                onClick={() => removeItem(index)}
                                style={{ padding: '8px', background: '#ff4444', color: 'white', border: 'none' }}
                            >
                                Remove
                            </button>
                        </div>
                    ))}
                    <button type="button" onClick={addItem} style={{ marginTop: '10px', padding: '8px 16px' }}>
                        Add Item
                    </button>
                </div>

                <div style={{ marginBottom: '15px' }}>
                    <label>Expected Delivery Date:</label>
                    <input
                        type="date"
                        name="expectedDelivery"
                        value={formData.expectedDelivery}
                        onChange={handleInputChange}
                        style={{ padding: '8px', marginLeft: '10px' }}
                    />
                </div>

                <div style={{ marginBottom: '15px', fontSize: '18px', fontWeight: 'bold' }}>
                    Total Amount: ${calculateTotal().toFixed(2)}
                </div>

                <button 
                    type="submit" 
                    disabled={submitting}
                    style={{ padding: '10px 20px', background: '#4CAF50', color: 'white', border: 'none' }}
                >
                    {submitting ? 'Creating...' : 'Create Purchase Order'}
                </button>

                {message && (
                    <div style={{ 
                        marginTop: '10px', 
                        color: message.includes('Error') ? 'red' : 'green' 
                    }}>
                        {message}
                    </div>
                )}
            </form>
        </div>
    );
};

export default CreatePurchaseOrder;