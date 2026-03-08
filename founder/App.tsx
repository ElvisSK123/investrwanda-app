import * as React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import Cookies from 'js-cookie';

// Layouts
import FounderLayout from './src/layouts/FounderLayout';

// Pages
import AuthPage from './src/pages/auth/AuthPage';
import FounderDashboard from './src/pages/founder/Dashboard';
import CreateListing from './src/pages/founder/CreateListing';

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
        return <Navigate to="/auth" replace />;
    }

    const user = JSON.parse(storedUser);
    const userRole = user.role?.toUpperCase();

    // 2. Check Role (Always allow ADMIN for flexibility in this portal)
    const isAllowed = allowedRoles.includes(userRole as UserRole) || userRole === 'ADMIN';

    if (!isAllowed) {
        return <Navigate to="/auth" replace />;
    }

    return <>{children}</>;
};

const App: React.FC = () => {
    return (
        <BrowserRouter>
            <Routes>
                <Route path="/auth" element={<AuthPage />} />

                {/* Main Founder Feature Access */}
                <Route
                    path="/founder/*"
                    element={
                        <AccessGuard allowedRoles={[UserRole.ENTREPRENEUR]} requiredPort="20003" subdomain="founder">
                            <FounderLayout />
                        </AccessGuard>
                    }
                >
                    <Route index element={<FounderDashboard />} />
                    <Route path="create" element={<CreateListing />} />
                </Route>

                {/* Root Redirects */}
                <Route path="/" element={<Navigate to="/founder" replace />} />
                <Route path="*" element={<Navigate to="/founder" replace />} />
            </Routes>
        </BrowserRouter>
    );
};

export default App;
