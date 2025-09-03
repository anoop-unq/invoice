import React, { useState, useEffect } from 'react';
import { getInvoices } from '../services/api';

const InvoiceList = ({ refresh }) => {
    const [invoices, setInvoices] = useState([]);
    const [loading, setLoading] = useState(true);
    const [page, setPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);

    useEffect(() => {
        const fetchInvoices = async () => {
            try {
                const response = await getInvoices(`page=${page}&limit=5`);
                setInvoices(response.data.invoices);
                setTotalPages(response.data.totalPages);
            } catch (error) {
                console.error('Error fetching invoices:', error);
            } finally {
                setLoading(false);
            }
        };

        fetchInvoices();
    }, [refresh, page]);

    const getStatusColor = (status) => {
        switch (status) {
            case 'matched': return 'green';
            case 'unmatched': return 'red';
            case 'approved': return 'blue';
            case 'paid': return 'purple';
            default: return 'gray';
        }
    };

    if (loading) return <div>Loading invoices...</div>;

    return (
        <div style={{ padding: '20px', border: '1px solid #ddd' }}>
            <h2>Recent Invoices</h2>
            
            {invoices.length === 0 ? (
                <p>No invoices processed yet.</p>
            ) : (
                <>
                    <div style={{ marginBottom: '20px' }}>
                        {invoices.map((invoice) => (
                            <div key={invoice._id} style={{
                                padding: '15px',
                                margin: '10px 0',
                                border: '1px solid #eee',
                                borderRadius: '5px'
                            }}>
                                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                                    <div>
                                        <strong>{invoice.invoiceNumber}</strong>
                                        <br />
                                        Supplier: {invoice.supplier?.name}
                                        <br />
                                        Amount: ${invoice.amount?.toFixed(2)}
                                    </div>
                                    <div style={{ textAlign: 'right' }}>
                                        <span style={{
                                            padding: '4px 8px',
                                            borderRadius: '4px',
                                            backgroundColor: getStatusColor(invoice.status),
                                            color: 'white',
                                            fontSize: '12px'
                                        }}>
                                            {invoice.status}
                                        </span>
                                        <br />
                                        Confidence: {invoice.matchConfidence}%
                                        <br />
                                        PO: {invoice.poNumber || 'N/A'}
                                    </div>
                                </div>
                                
                                {invoice.discrepancies && invoice.discrepancies.length > 0 && (
                                    <div style={{ marginTop: '10px', fontSize: '14px', color: 'orange' }}>
                                        <strong>Discrepancies:</strong>
                                        <ul>
                                            {invoice.discrepancies.map((disc, idx) => (
                                                <li key={idx}>
                                                    {disc.field}: Expected {disc.expected}, Got {disc.actual}
                                                </li>
                                            ))}
                                        </ul>
                                    </div>
                                )}
                            </div>
                        ))}
                    </div>

                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <button 
                            disabled={page <= 1}
                            onClick={() => setPage(page - 1)}
                            style={{ padding: '8px 16px' }}
                        >
                            Previous
                        </button>
                        
                        <span>Page {page} of {totalPages}</span>
                        
                        <button 
                            disabled={page >= totalPages}
                            onClick={() => setPage(page + 1)}
                            style={{ padding: '8px 16px' }}
                        >
                            Next
                        </button>
                    </div>
                </>
            )}
        </div>
    );
};

export default InvoiceList;