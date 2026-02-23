import * as React from 'react';
import { BrowserRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom';

// Layouts
import PublicLayout from './src/layouts/PublicLayout';
import FounderLayout from './src/layouts/FounderLayout';
import InvestorLayout from './src/layouts/InvestorLayout';

// Public Pages
import Home from './src/pages/public/Home';
import Marketplace from './src/pages/public/Marketplace';
import ListingDetail from './src/pages/public/ListingDetail';
import About from './src/pages/public/About';
import PrivacyPolicy from './src/pages/public/PrivacyPolicy';
import TermsAndConditions from './src/pages/public/TermsAndConditions';
import AuthPage from './src/pages/auth/AuthPage';

// Founder Pages
import FounderDashboard from './src/pages/founder/Dashboard';
import CreateListing from './src/pages/founder/CreateListing';

// Investor Pages
import InvestorDashboard from './src/pages/investor/Dashboard';

import { UserRole } from './src/types';

const AccessGuard: React.FC<{
  children: React.ReactNode,
  allowedRoles: UserRole[],
  requiredPort: string
}> = ({ children, allowedRoles, requiredPort }) => {
  const currentPort = window.location.port;
  const storedUser = localStorage.getItem('invest_rwanda_user') || localStorage.getItem('user');
  const token = localStorage.getItem('invest_rwanda_token') || localStorage.getItem('token');

  // 1. Check Login
  if (!token || !storedUser) {
    return <Navigate to="/auth" replace />;
  }

  const user = JSON.parse(storedUser);
  const userRole = user.role?.toUpperCase();

  // 2. Check Role
  const isAllowed = allowedRoles.includes(userRole as UserRole);

  if (!isAllowed) {
    // Redirect to correct dashboard based on ROLE, ensuring correct PORT
    if (userRole === UserRole.ENTREPRENEUR) {
      if (currentPort !== '20003') {
        window.location.href = `http://${window.location.hostname}:20003/founder`;
        return null;
      }
      return <Navigate to="/founder" />;
    }
    if (userRole === UserRole.INVESTOR) {
      if (currentPort !== '30020') {
        window.location.href = `http://${window.location.hostname}:30020/investor`;
        return null;
      }
      return <Navigate to="/investor" />;
    }
    return <Navigate to="/home" replace />;
  }

  // 3. Role is allowed, but are we on the right port?
  if (currentPort !== requiredPort) {
    // We are allowed (e.g. Admin), but on wrong port for this specific route?
    // Redirect to the correct port for THIS route
    window.location.href = `http://${window.location.hostname}:${requiredPort}${window.location.pathname}`;
    return null;
  }

  return <>{children}</>;
};

const App: React.FC = () => {
  return (
    <BrowserRouter>
      <Routes>
        {/* Public Routes (Port 30020) */}
        <Route path="/home" element={window.location.port === '20003' ? <Navigate to="/founder" replace /> : <PublicLayout />}>
          <Route index element={<Home />} />
          <Route path="marketplace" element={<Marketplace />} />
          <Route path="listing/:id" element={<ListingDetail />} />
          <Route path="about" element={<About />} />
          <Route path="privacy-policy" element={<PrivacyPolicy />} />
          <Route path="terms-and-conditions" element={<TermsAndConditions />} />
        </Route>

        {/* Authentication Route */}
        <Route path="/auth" element={<AuthPage />} />

        {/* Investor Routes (Port 30020 Only) */}
        <Route
          path="/investor"
          element={
            <AccessGuard allowedRoles={[UserRole.INVESTOR, UserRole.ADMIN]} requiredPort="30020">
              <InvestorLayout />
            </AccessGuard>
          }
        >
          <Route index element={<InvestorDashboard />} />
        </Route>

        {/* Founder Routes (Port 20003 Only) */}
        <Route
          path="/founder"
          element={
            <AccessGuard allowedRoles={[UserRole.ENTREPRENEUR, UserRole.ADMIN]} requiredPort="20003">
              <FounderLayout />
            </AccessGuard>
          }
        >
          <Route index element={<FounderDashboard />} />
          <Route path="create" element={<CreateListingRoute />} />
        </Route>

        {/* Root Redirect */}
        <Route path="/" element={<RootRedirect />} />

        {/* Catch-all to root */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
};

const RootRedirect: React.FC = () => {
  const isFounderPort = window.location.port === '20003';
  const storedUser = localStorage.getItem('invest_rwanda_user') || localStorage.getItem('user');
  const user = storedUser ? JSON.parse(storedUser) : null;
  const userRole = user?.role?.toUpperCase();

  if (user) {
    // 1. Entrepreneur Logic
    if (userRole === UserRole.ENTREPRENEUR || userRole === 'FOUNDER' || userRole === 'SELLER') {
      if (!isFounderPort) {
        window.location.href = `http://${window.location.hostname}:20003/founder`;
        return null;
      }
      return <Navigate to="/founder" replace />;
    }

    // 2. Investor Logic
    if (userRole === UserRole.INVESTOR || userRole === UserRole.ADMIN) {
      if (isFounderPort) {
        window.location.href = `http://${window.location.hostname}:30020/investor`;
        return null;
      }
      return <Navigate to="/investor" replace />;
    }
  }

  // Default: Go to Home
  // If on founder port and not authorized, go to auth or home? 
  // Founder port shouldn't really have a home, but we'll fallback to Auth if not logged in.
  if (isFounderPort) return <Navigate to="/auth" replace />;

  return <Navigate to="/home" replace />;
};

const CreateListingRoute: React.FC = () => {
  return <CreateListing />;
};

export default App;
