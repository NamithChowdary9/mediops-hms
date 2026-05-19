import React from 'react';
import { useNavigate } from 'react-router-dom';

const NotFound = () => {
  const navigate = useNavigate();
  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', backgroundColor: '#f8fafc' }}>
      <h1 style={{ fontSize: '72px', fontWeight: '700', color: '#2563eb', margin: '0' }}>404</h1>
      <p style={{ fontSize: '20px', color: '#6b7280', margin: '12px 0 24px' }}>Page not found</p>
      <button onClick={() => navigate('/dashboard')} style={{ padding: '10px 24px', backgroundColor: '#2563eb', color: '#fff', border: 'none', borderRadius: '8px', cursor: 'pointer', fontSize: '14px' }}>
        Go to Dashboard
      </button>
    </div>
  );
};

export default NotFound;