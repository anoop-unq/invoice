import React, { useState, useEffect } from 'react';
import { getReconciliationStats } from '../services/api';

const ReconciliationStats = ({ refresh }) => {
    const [stats, setStats] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchStats = async () => {
            try {
                const response = await getReconciliationStats();
                setStats(response.data);
            } catch (error) {
                console.error('Error fetching stats:', error);
            } finally {
                setLoading(false);
            }
        };

        fetchStats();
    }, [refresh]);

    if (loading) return <div>Loading statistics...</div>;
    if (!stats) return <div>Error loading statistics</div>;

    const formatTime = (ms) => {
        if (!ms) return '0s';
        const seconds = Math.floor(ms / 1000);
        return `${seconds}s`;
    };

    return (
        <div style={{ marginBottom: '30px', padding: '20px', border: '1px solid #ddd' }}>
            <h2>Reconciliation Statistics</h2>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '20px' }}>
                <div style={{ textAlign: 'center' }}>
                    <h3>Total Invoices</h3>
                    <p style={{ fontSize: '24px', fontWeight: 'bold' }}>{stats.totalInvoices}</p>
                </div>
                <div style={{ textAlign: 'center' }}>
                    <h3>Match Rate</h3>
                    <p style={{ fontSize: '24px', fontWeight: 'bold', color: stats.matchRate > 80 ? 'green' : 'orange' }}>
                        {stats.matchRate.toFixed(1)}%
                    </p>
                </div>
                <div style={{ textAlign: 'center' }}>
                    <h3>Avg Processing Time</h3>
                    <p style={{ fontSize: '24px', fontWeight: 'bold' }}>{formatTime(stats.avgProcessingTime)}</p>
                </div>
            </div>
        </div>
    );
};

export default ReconciliationStats;