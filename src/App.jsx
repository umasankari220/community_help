import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';

// Pages
import Home from './pages/Home';
import Login from './pages/Login';
import Register from './pages/Register';
import UserDashboard from './pages/UserDashboard';
import SearchServices from './pages/SearchServices';
import ServiceRequest from './pages/ServiceRequest';
import ServiceDetail from './pages/ServiceDetail';
import Payment from './pages/Payment';
import ProviderDashboard from './pages/ProviderDashboard';
import AdminDashboard from './pages/AdminDashboard';
import ProtectedRoute from './auth/ProtectedRoute';
import { useAuth } from './auth/AuthContext';
import Splash from './pages/Splash';

function RootRedirect() {
  const { isBootstrapping, isAuthenticated, user } = useAuth();

  if (isBootstrapping) return <Splash />;

  if (!isAuthenticated) return <Navigate to="/login" replace />;

  const target = user?.role === 'admin' ? '/admin' : user?.role === 'provider' ? '/provider' : '/home';
  return <Navigate to={target} replace />;
}

function App() {
  return (
    <Router>
      <div className="font-sans text-gray-900 bg-white min-h-screen">
        <Routes>
          <Route path="/" element={<RootRedirect />} />
          <Route path="/home" element={<Home />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/search" element={<SearchServices />} />
          <Route path="/service/:id" element={<ServiceDetail />} />

          <Route element={<ProtectedRoute roles={['user']} />}>
            <Route path="/dashboard" element={<UserDashboard />} />
            <Route path="/request/:id" element={<ServiceRequest />} />
            <Route path="/payment" element={<Payment />} />
            <Route path="/payment/:requestId" element={<Payment />} />
          </Route>

          <Route element={<ProtectedRoute roles={['provider']} />}>
            <Route path="/provider/*" element={<ProviderDashboard />} />
          </Route>

          <Route element={<ProtectedRoute roles={['admin']} />}>
            <Route path="/admin/*" element={<AdminDashboard />} />
          </Route>

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </div>
    </Router>
  );
}

export default App;