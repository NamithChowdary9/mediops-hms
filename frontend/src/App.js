import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider, useAuth } from './context/AuthContext';
import MainLayout from './layouts/MainLayout';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import Inventory from './pages/Inventory';
import Patients from './pages/Patients';
import Staff from './pages/Staff';
import Billing from './pages/Billing';
import Lab from './pages/Lab';
import Beds from './pages/Beds';
import Pharmacy from './pages/Pharmacy';
import Analytics from './pages/Analytics';
import AIAssistant from './pages/AIAssistant';
import NotFound from './pages/NotFound';

const PrivateRoute = ({ children }) => {
  const { user, loading } = useAuth();
  if (loading) return (
    <div style={{
      display: 'flex', justifyContent: 'center', alignItems: 'center',
      height: '100vh', background: '#020818', color: '#06b6d4',
      fontFamily: 'Manrope, sans-serif', fontSize: '16px', gap: '12px'
    }}>
      <div style={{
        width: '24px', height: '24px', border: '3px solid rgba(6,182,212,0.3)',
        borderTopColor: '#06b6d4', borderRadius: '50%',
        animation: 'spin 0.8s linear infinite'
      }}></div>
      Loading MediOps...
    </div>
  );
  return user ? <MainLayout>{children}</MainLayout> : <Navigate to="/login" />;
};

const App = () => {
  return (
    <AuthProvider>
      <Router>
        <Toaster
          position="top-right"
          toastOptions={{
            style: {
              background: '#0a0e23',
              color: '#e2e8f0',
              border: '1px solid rgba(255,255,255,0.1)',
              borderRadius: '12px',
              fontFamily: 'Manrope, sans-serif'
            }
          }}
        />
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/dashboard" element={<PrivateRoute><Dashboard /></PrivateRoute>} />
          <Route path="/inventory" element={<PrivateRoute><Inventory /></PrivateRoute>} />
          <Route path="/patients" element={<PrivateRoute><Patients /></PrivateRoute>} />
          <Route path="/staff" element={<PrivateRoute><Staff /></PrivateRoute>} />
          <Route path="/billing" element={<PrivateRoute><Billing /></PrivateRoute>} />
          <Route path="/lab" element={<PrivateRoute><Lab /></PrivateRoute>} />
          <Route path="/beds" element={<PrivateRoute><Beds /></PrivateRoute>} />
          <Route path="/pharmacy" element={<PrivateRoute><Pharmacy /></PrivateRoute>} />
          <Route path="/analytics" element={<PrivateRoute><Analytics /></PrivateRoute>} />
          <Route path="/ai" element={<PrivateRoute><AIAssistant /></PrivateRoute>} />
          <Route path="/" element={<Navigate to="/dashboard" />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </Router>
    </AuthProvider>
  );
};

export default App;