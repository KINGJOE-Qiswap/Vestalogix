import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import { ToastProvider } from './contexts/ToastContext';
import Landing from './pages/landing';
import Auth from './pages/auth';
import ForgotPassword from './pages/ForgotPassword';
import ResetPassword from './pages/ResetPassword';
import ShipperDashboard from './pages/shipperdashboard';
import CarrierDashboard from './pages/carrierdashboard';
import AdminDashboard from './pages/admindashboard';
import Dashboard from './pages/dashboard';
import NewShipment from './pages/newshipment';
import TrackingShipment from './pages/trackingshipment';
import ShipmentDetail from './pages/shipmentdetail';
import Privacy from "./pages/privacy";
import Terms from "./pages/terms";
import ToastContainer from './components/ToastContainer';

function ProtectedRoute({ children, role }) {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-950 text-white">
        <div className="text-center">
          <div className="animate-spin inline-block h-8 w-8 border-4 border-blue-600 border-t-transparent rounded-full mb-4"></div>
          <p className="text-slate-400">Loading...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/auth" replace />;
  }

  if (role && user.user_metadata?.role !== role) {
    return <Navigate to="/" replace />;
  }

  return <>{children}</>;
}

export default function App() {
  return (
    <AuthProvider>
      <ToastProvider>
        <Router>
          <Routes>
            <Route path="/" element={<Landing />} />
            <Route path="/auth" element={<Auth />} />
            <Route path="/forgot-password" element={<ForgotPassword />} />
            <Route path="/reset-password" element={<ResetPassword />} />
            <Route path="/shipper" element={<ProtectedRoute><ShipperDashboard /></ProtectedRoute>} />
            <Route path="/carrier" element={<ProtectedRoute><CarrierDashboard /></ProtectedRoute>} />
            <Route path="/admin" element={<ProtectedRoute role="admin"><AdminDashboard /></ProtectedRoute>} />
            <Route path="/dashboard" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
            <Route path="/new" element={<NewShipment />} />
            <Route path="/tracking" element={<TrackingShipment />} />
            <Route path="/track" element={<TrackingShipment />} />
            <Route path="/shipment/:id" element={<ShipmentDetail />} />
            <Route path="/privacy" element={<Privacy />} />
            <Route path="/terms" element={<Terms />} />
          </Routes>
          <ToastContainer />
        </Router>
      </ToastProvider>
    </AuthProvider>
  );
}
