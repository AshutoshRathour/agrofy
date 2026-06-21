import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import './styles/global.css';

import { AuthProvider, useAuth } from './context/AuthContext';
import LoginPage        from './pages/LoginPage';
import SignupPage       from './pages/SignupPage';
import FarmerDashboard  from './pages/FarmerDashboard';
import DistributorDashboard from './pages/DistributorDashboard';
import RetailerDashboard from './pages/RetailerDashboard';
import ConsumerPage     from './pages/ConsumerPage';
import LandingPage      from './pages/LandingPage';

const ProtectedRoute = ({ children, role }) => {
  const { user, loading } = useAuth();
  if (loading) return <div className="loading-center"><div className="spinner spinner-lg" /></div>;
  if (!user) return <Navigate to="/login" replace />;
  if (role && user.role !== role) return <Navigate to={`/${user.role}`} replace />;
  return children;
};

const RoleRedirect = () => {
  const { user } = useAuth();
  if (!user) return <Navigate to="/login" replace />;
  return <Navigate to={`/${user.role}`} replace />;
};

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/"            element={<LandingPage />} />
          <Route path="/login"       element={<LoginPage />} />
          <Route path="/signup"      element={<SignupPage />} />
          <Route path="/dashboard"   element={<RoleRedirect />} />
          <Route path="/product" element={<ConsumerPage />} />
          <Route path="/product/:productId" element={<ConsumerPage />} />

          <Route path="/farmer" element={
            <ProtectedRoute role="farmer"><FarmerDashboard /></ProtectedRoute>
          } />
          <Route path="/distributor" element={
            <ProtectedRoute role="distributor"><DistributorDashboard /></ProtectedRoute>
          } />
          <Route path="/retailer" element={
            <ProtectedRoute role="retailer"><RetailerDashboard /></ProtectedRoute>
          } />
        </Routes>
      </BrowserRouter>
      <ToastContainer position="bottom-right" theme="light" autoClose={3500} />
    </AuthProvider>
  );
}
