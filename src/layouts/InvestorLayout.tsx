import * as React from 'react';
import { Outlet, useNavigate } from 'react-router-dom';
import Footer from '../components/shared/Footer';
import { AppView } from '../types';

/**
 * Investor Layout - Wraps all investor dashboard pages
 * This will be expanded with investor-specific navigation and sidebar.
 */
const InvestorLayout: React.FC = () => {
    const navigate = useNavigate();

    const handleNavigate = (view: AppView) => {
        window.scrollTo(0, 0);
        switch (view) {
            case AppView.LANDING: navigate('/home'); break;
            // Override Marketplace link for investors to go to their dashboard
            case AppView.MARKETPLACE: navigate('/investor'); break;
            case AppView.ABOUT: navigate('/home/about'); break;
            case AppView.HOW_IT_WORKS:
                navigate('/home');
                setTimeout(() => {
                    document.getElementById('how-it-works')?.scrollIntoView({ behavior: 'smooth' });
                }, 100);
                break;
            case AppView.WHY_RWANDA:
                navigate('/home');
                setTimeout(() => {
                    document.getElementById('why-invest')?.scrollIntoView({ behavior: 'smooth' });
                }, 100);
                break;
            case AppView.PRIVACY_POLICY: navigate('/home/privacy-policy'); break;
            case AppView.TERMS_AND_CONDITIONS: navigate('/home/terms-and-conditions'); break;
            default: navigate('/home');
        }
    };

    return (
        <div className="min-h-screen bg-white flex flex-col">
            <div className="flex-1">
                <Outlet />
            </div>
            <Footer onNavigate={handleNavigate} />
        </div>
    );
};

export default InvestorLayout;
