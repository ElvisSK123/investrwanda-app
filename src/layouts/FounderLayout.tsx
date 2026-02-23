import * as React from 'react';
import { Outlet } from 'react-router-dom';

/**
 * Founder Layout - Wraps all founder dashboard pages
 * The FounderDashboard component already has its own layout,
 * so this layout just provides the outlet for nested routes.
 */
const FounderLayout: React.FC = () => {
    return (
        <div className="min-h-screen bg-white">
            <Outlet />
        </div>
    );
};

export default FounderLayout;
