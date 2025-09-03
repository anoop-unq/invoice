import React, { useState } from 'react';
import InvoiceUpload from './components/InvoiceUpload';
import ReconciliationStats from './components/ReconciliationStats';
import InvoiceList from './components/InvoiceList';
import CreatePurchaseOrder from './components/CreatePurchaseOrder';

function App() {
    const [refresh, setRefresh] = useState(0);
    const [activeTab, setActiveTab] = useState('invoices');

    const handleInvoiceProcessed = () => {
        setRefresh(prev => prev + 1);
    };

    const handlePOCreated = () => {
        setRefresh(prev => prev + 1);
    };

    return (
        <div className="App">
            <header style={{ padding: '20px', background: '#f5f5f5' }}>
                <h1>Procurement Automation System</h1>
                <nav style={{ marginTop: '10px' }}>
                    <button 
                        onClick={() => setActiveTab('invoices')} 
                        style={{ 
                            padding: '10px 20px', 
                            marginRight: '10px', 
                            background: activeTab === 'invoices' ? '#4CAF50' : '#ddd',
                            color: activeTab === 'invoices' ? 'white' : 'black',
                            border: 'none'
                        }}
                    >
                        Invoice Processing
                    </button>
                    <button 
                        onClick={() => setActiveTab('pos')} 
                        style={{ 
                            padding: '10px 20px', 
                            background: activeTab === 'pos' ? '#4CAF50' : '#ddd',
                            color: activeTab === 'pos' ? 'white' : 'black',
                            border: 'none'
                        }}
                    >
                        Purchase Orders
                    </button>
                </nav>
            </header>
            
            <main style={{ padding: '20px' }}>
                {activeTab === 'invoices' ? (
                    <>
                        <InvoiceUpload onProcess={handleInvoiceProcessed} />
                        <ReconciliationStats refresh={refresh} />
                        <InvoiceList refresh={refresh} />
                    </>
                ) : (
                    <CreatePurchaseOrder onCreated={handlePOCreated} />
                )}
            </main>
        </div>
    );
}

export default App;