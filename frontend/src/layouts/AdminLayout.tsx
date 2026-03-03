import * as React from 'react';
import { Outlet, Navigate } from 'react-router-dom';
import { adminAuthService } from '../services/adminAuthService';

/**
 * Admin Layout - Wraps all admin dashboard pages
 * The AdminDashboard component already has its own sidebar and header,
 * so this layout just provides the outlet for nested routes.
 */
const AdminLayout: React.FC = () => {
    const isAuthenticated = adminAuthService.isAuthenticated();

    if (!isAuthenticated) {
        return <Navigate to="/login" replace />;
    }

    return (
        <div className="min-h-screen bg-white">
            <Outlet />
        </div>
    );
};

export default AdminLayout;
