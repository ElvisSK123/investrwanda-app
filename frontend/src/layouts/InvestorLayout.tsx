import * as React from 'react';
import { Outlet } from 'react-router-dom';

/**
 * Investor Layout - Wraps all investor dashboard pages
 * This will be expanded with investor-specific navigation and sidebar.
 */
const InvestorLayout: React.FC = () => {
    return (
        <div className="min-h-screen bg-white flex flex-col">
            <div className="flex-1">
                <Outlet />
            </div>
            <footer className="bg-white py-6 mt-auto">
                <div className="flex flex-col md:flex-row items-center justify-center pt-10 space-y-4 md:space-y-0 text-sm text-slate-900 font-bold tracking-tight">
                    <p>© 2026 InvestRwanda Marketplace. All rights reserved.</p>
                </div>
            </footer>
        </div>
    );
};

export default InvestorLayout;
