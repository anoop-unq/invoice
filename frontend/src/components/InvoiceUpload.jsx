import React, { useState } from 'react';
import { processInvoice } from '../services/api';

const InvoiceUpload = ({ onProcess }) => {
    const [uploading, setUploading] = useState(false);
    const [result, setResult] = useState(null);
    const [error, setError] = useState('');

    const handleFileUpload = async (event) => {
        const file = event.target.files[0];
        if (!file) return;

        setUploading(true);
        setError('');
        setResult(null);

        try {
            const reader = new FileReader();
            reader.onload = async (e) => {
                const base64Image = e.target.result.split(',')[1];
                
                const response = await processInvoice({
                    invoiceImage: base64Image,
                    fileName: file.name
                });

                setResult(response.data);
                onProcess();
            };
            reader.readAsDataURL(file);
        } catch (err) {
            setError('Failed to process invoice: ' + (err.response?.data?.message || err.message));
        } finally {
            setUploading(false);
        }
    };

    return (
        <div style={{ marginBottom: '30px', padding: '20px', border: '1px solid #ddd' }}>
            <h2>Upload Invoice for Processing</h2>
            <input
                type="file"
                accept="image/*,.pdf"
                onChange={handleFileUpload}
                disabled={uploading}
            />
            
            {uploading && <p>Processing invoice...</p>}
            
            {error && (
                <div style={{ color: 'red', marginTop: '10px' }}>
                    Error: {error}
                </div>
            )}
            
            {result && (
                <div style={{ marginTop: '20px', padding: '15px', background: '#f0f8ff' }}>
                    <h3>Processing Results</h3>
                    <p><strong>Status:</strong> {result.invoice.status}</p>
                    <p><strong>Confidence:</strong> {result.matchResult.confidence}%</p>
                    <p><strong>PO Number:</strong> {result.matchResult.poNumber || 'None'}</p>
                    
                    {result.matchResult.discrepancies && result.matchResult.discrepancies.length > 0 && (
                        <div>
                            <h4>Discrepancies:</h4>
                            <ul>
                                {result.matchResult.discrepancies.map((disc, index) => (
                                    <li key={index}>
                                        {disc.field}: Expected {disc.expected}, Got {disc.actual}
                                    </li>
                                ))}
                            </ul>
                        </div>
                    )}
                </div>
            )}
        </div>
    );
};

export default InvoiceUpload;