import React, { useEffect, useState } from 'react';
import { api } from '../services/api';

function TestConnection() {
  const [backendStatus, setBackendStatus] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const checkConnection = async () => {
      setLoading(true);
      try {
        const health = await api.healthCheck();
        setBackendStatus(health);
      } catch (error: any) {
        setBackendStatus({ status: "error", error: error?.message || String(error) });
      } finally {
        setLoading(false);
      }
    };
    
    checkConnection();
  }, []);

  return (
    <div style={{ padding: '40px', maxWidth: '600px', margin: '0 auto' }}>
      <h1>EchoRevive AI - Connection Test</h1>
      
      <div style={{ 
        marginTop: '20px', 
        padding: '20px', 
        borderRadius: '10px',
        backgroundColor: loading ? '#f3f4f6' : 
                        (backendStatus?.status === 'healthy' ? '#d1fae5' : '#fee2e2')
      }}>
        <h3>Backend Connection Status</h3>
        {loading ? (
          <p>Checking connection...</p>
        ) : (
          <>
            <p><strong>Status:</strong> {backendStatus?.status || 'unknown'}</p>
            <p><strong>Service:</strong> {backendStatus?.service || 'N/A'}</p>
            {backendStatus?.error && (
              <p style={{ color: 'red' }}><strong>Error:</strong> {backendStatus.error}</p>
            )}
          </>
        )}
      </div>

      <div style={{ marginTop: '30px' }}>
        <h4>Testing URLs:</h4>
        <ul>
          <li><a href="http://localhost:8080/health" target="_blank" rel="noreferrer">Backend Health Check</a></li>
          <li><a href="http://localhost:8080/test" target="_blank" rel="noreferrer">Backend Test Endpoint</a></li>
          <li><a href="http://localhost:3000" target="_blank" rel="noreferrer">Frontend Home</a></li>
        </ul>
      </div>
    </div>
  );
}

export default TestConnection;
