import * as React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import Cookies from 'js-cookie';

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
import FAQ from './src/components/FAQ';

// Founder Pages
import FounderDashboard from './src/pages/founder/Dashboard';
import CreateListing from './src/pages/founder/CreateListing';

// Investor Pages
import InvestorDashboard from './src/pages/investor/Dashboard';

import { UserRole } from './src/types';

const AccessGuard: React.FC<{
  children: React.ReactNode,
  allowedRoles: UserRole[],
  requiredPort: string,
  subdomain?: 'investor' | 'founder'
}> = ({ children, allowedRoles, requiredPort, subdomain }) => {
  const currentPort = window.location.port;
  const hostname = window.location.hostname;
  const isLocalhost = hostname === 'localhost';

  // Read auth token from localStorage OR js-cookie
  let storedUser = localStorage.getItem('invest_rwanda_user') || localStorage.getItem('user');
  let token = localStorage.getItem('invest_rwanda_token') || localStorage.getItem('token');

  if (!storedUser) {
    const cookieUser = Cookies.get('invest_rwanda_user');
    if (cookieUser) storedUser = cookieUser;
  }
  if (!token) {
    const cookieToken = Cookies.get('invest_rwanda_token');
    if (cookieToken) token = cookieToken;
  }

  // 1. Check Login
  if (!token || !storedUser) {
    if (!isLocalhost && subdomain) {
      const isVercel = hostname.endsWith('.vercel.app');
      if (!isVercel) {
        const baseDomain = hostname.split('.').slice(-2).join('.');
        window.location.href = `https://${baseDomain}/auth`;
        return null;
      }
    }
    return <Navigate to="/auth" replace />;
  }

  const user = JSON.parse(storedUser);
  const userRole = user.role?.toUpperCase();

  // 2. Check Role
  const isAllowed = allowedRoles.includes(userRole as UserRole);

  if (!isAllowed) {
    if (userRole === UserRole.ENTREPRENEUR) {
      if (isLocalhost && currentPort !== '20003') {
        window.location.href = `http://localhost:20003/founder`;
        return null;
      }
      if (!isLocalhost && !hostname.startsWith('founder.') && !hostname.endsWith('.vercel.app')) {
        const baseDomain = hostname.split('.').slice(-2).join('.');
        window.location.href = `https://founder.${baseDomain}/`;
        return null;
      }
      return <Navigate to="/founder" />;
    }
    if (userRole === UserRole.INVESTOR) {
      if (isLocalhost && currentPort !== '30020') {
        window.location.href = `http://localhost:30020/explore`;
        return null;
      }
      if (!isLocalhost && !hostname.startsWith('investor.') && !hostname.endsWith('.vercel.app')) {
        const baseDomain = hostname.split('.').slice(-2).join('.');
        window.location.href = `https://investor.${baseDomain}/explore`;
        return null;
      }
      return <Navigate to="/explore" />;
    }
    return <Navigate to="/" replace />;
  }

  // 3. Environment Specific Port/Domain Forcing
  if (isLocalhost && requiredPort && currentPort !== requiredPort) {
    window.location.href = `http://localhost:${requiredPort}${window.location.pathname}`;
    return null;
  }

  if (!isLocalhost && subdomain) {
    const isVercel = hostname.endsWith('.vercel.app');
    if (!isVercel && !hostname.startsWith(`${subdomain}.`)) {
      const baseDomain = hostname.split('.').slice(-2).join('.');
      window.location.href = `https://${subdomain}.${baseDomain}${window.location.pathname}`;
      return null;
    }
  }

  return <>{children}</>;
};

const RootRedirect: React.FC = () => {
  const currentPort = window.location.port;
  const hostname = window.location.hostname;
  const isLocalhost = hostname === 'localhost';
  const isFounderPort = currentPort === '20003';

  let storedUser = localStorage.getItem('invest_rwanda_user') || localStorage.getItem('user');
  if (!storedUser) storedUser = Cookies.get('invest_rwanda_user') || null;

  const user = storedUser ? JSON.parse(storedUser) : null;
  const userRole = user?.role?.toUpperCase();

  if (user) {
    if (userRole === UserRole.ENTREPRENEUR || userRole === 'FOUNDER' || userRole === 'SELLER') {
      if (isLocalhost && !isFounderPort) {
        window.location.href = `http://localhost:20003/founder`;
        return null;
      }
      if (!isLocalhost && !hostname.startsWith('founder.') && !hostname.endsWith('.vercel.app')) {
        const baseDomain = hostname.split('.').slice(-2).join('.');
        window.location.href = `https://founder.${baseDomain}/`;
        return null;
      }
      return <Navigate to="/founder" replace />;
    }

    if (userRole === UserRole.INVESTOR || userRole === UserRole.ADMIN) {
      if (isLocalhost && isFounderPort) {
        window.location.href = `http://localhost:30020/explore`;
        return null;
      }
      if (!isLocalhost && !hostname.startsWith('investor.') && !hostname.endsWith('.vercel.app')) {
        const baseDomain = hostname.split('.').slice(-2).join('.');
        window.location.href = `https://investor.${baseDomain}/explore`;
        return null;
      }
      return <Navigate to="/explore" replace />;
    }
  }

  if (isLocalhost && isFounderPort) return <Navigate to="/auth" replace />;
  return <Navigate to="/" replace />;
};

const App: React.FC = () => {
  const hostname = window.location.hostname;
  const isLocalhost = hostname === 'localhost';
  const currentPort = window.location.port;

  // Subdomain Detection logic
  const isInvestorSubdomain = hostname.startsWith('investor.');
  const isFounderSubdomain = hostname.startsWith('founder.');

  // --- 1. Investor Subdomain Tree ---
  // Localhost simulates this via the /explore path logic below, but in prod we branch entirely
  if (isInvestorSubdomain) {
    return (
      <BrowserRouter>
        <Routes>
          <Route path="/auth" element={<AuthPage />} />
          {/* Support vanity URLs and implicit /explore root locally on subdomain root */}
          <Route
            path="/:titleSlug?"
            element={
              <AccessGuard allowedRoles={[UserRole.INVESTOR, UserRole.ADMIN]} requiredPort="30020" subdomain="investor">
                <InvestorLayout />
              </AccessGuard>
            }
          >
            <Route index element={<InvestorDashboard />} />
          </Route>
          {/* Catch-all to app root */}
          <Route path="/" element={<Navigate to="/explore" replace />} />
          <Route path="*" element={<Navigate to="/explore" replace />} />
        </Routes>
      </BrowserRouter>
    );
  }

  // --- 2. Founder Subdomain Tree ---
  if (isFounderSubdomain || (isLocalhost && currentPort === '20003')) {
    return (
      <BrowserRouter>
        <Routes>
          <Route path="/auth" element={<AuthPage />} />
          <Route
            path="/founder/*"
            element={
              <AccessGuard allowedRoles={[UserRole.ENTREPRENEUR, UserRole.ADMIN]} requiredPort="20003" subdomain="founder">
                <FounderLayout />
              </AccessGuard>
            }
          >
            <Route index element={<FounderDashboard />} />
            <Route path="create" element={<CreateListing />} />
          </Route>
          {/* Default to founder */}
          <Route path="/" element={<Navigate to="/founder" replace />} />
          <Route path="*" element={<Navigate to="/founder" replace />} />
        </Routes>
      </BrowserRouter>
    );
  }

  // --- 3. Default Public Tree (investrwanda.today or Localhost 30020) ---
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<PublicLayout />}>
          <Route index element={<Home />} />
          <Route path="Opportunities" element={<Marketplace />} />
          <Route path="listing/:id" element={<ListingDetail />} />
          <Route path="about" element={<About />} />
          <Route path="privacy-policy" element={<PrivacyPolicy />} />
          <Route path="terms-and-conditions" element={<TermsAndConditions />} />
          <Route path="FAQ" element={<FAQ />} />
        </Route>

        <Route path="/auth" element={<AuthPage />} />

        {/* Support localhost naked vanity URLs (and /explore implicitly) */}
        <Route
          path="/:titleSlug"
          element={
            <AccessGuard allowedRoles={[UserRole.INVESTOR, UserRole.ADMIN]} requiredPort="30020" subdomain="investor">
              <InvestorLayout />
            </AccessGuard>
          }
        >
          <Route index element={<InvestorDashboard />} />
        </Route>

        {/* Founder Routes (for Vercel/Path-based access) */}
        <Route
          path="/founder/*"
          element={
            <AccessGuard allowedRoles={[UserRole.ENTREPRENEUR, UserRole.ADMIN]} requiredPort="20003" subdomain="founder">
              <FounderLayout />
            </AccessGuard>
          }
        >
          <Route index element={<FounderDashboard />} />
          <Route path="create" element={<CreateListing />} />
        </Route>

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
};

export default App;
