import * as React from 'react';
import { Outlet } from 'react-router-dom';

/**
 * Investor Layout - Wraps all investor dashboard pages
 * This will be expanded with investor-specific navigation and sidebar.
 */
const InvestorLayout: React.FC = () => {
    return <Outlet />;
};

export default InvestorLayout;
