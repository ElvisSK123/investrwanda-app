import * as React from 'react';
import { Outlet, useNavigate } from 'react-router-dom';
import Navbar from '../components/shared/Navbar';
import Footer from '../components/shared/Footer';
import { AppView } from '../types';

const PublicLayout: React.FC = () => {
    const navigate = useNavigate();

    // Get user from storage
    const storedUser = localStorage.getItem('invest_rwanda_user') || localStorage.getItem('user');
    const user = storedUser ? JSON.parse(storedUser) : null;

    const handleNavigate = (view: AppView) => {
        window.scrollTo(0, 0);
        switch (view) {
            case AppView.LANDING: navigate('/'); window.scrollTo(0, 0); break;
            case AppView.MARKETPLACE: navigate('/Opportunities'); window.scrollTo(0, 0); break;
            case AppView.ABOUT: navigate('/about'); window.scrollTo(0, 0); break;
            case AppView.DASHBOARD: navigate('/founder'); window.scrollTo(0, 0); break;
            case AppView.HOW_IT_WORKS:
                navigate('/');
                setTimeout(() => {
                    document.getElementById('how-it-works')?.scrollIntoView({ behavior: 'smooth' });
                }, 100);
                break;
            case AppView.WHY_RWANDA:
                navigate('/');
                setTimeout(() => {
                    document.getElementById('why-invest')?.scrollIntoView({ behavior: 'smooth' });
                }, 100);
                break;
            case AppView.PRIVACY_POLICY: navigate('/privacy-policy'); window.scrollTo(0, 0); break;
            case AppView.TERMS_AND_CONDITIONS: navigate('/terms-and-conditions'); window.scrollTo(0, 0); break;
            case AppView.FAQ: navigate('/FAQ'); window.scrollTo(0, 0); break;
        }
    };

    const handleDashboard = () => {
        window.scrollTo(0, 0);
        navigate('/founder');
    };

    const handleInvestor = () => {
        window.scrollTo(0, 0);
        navigate('/explore');
    };

    return (
        <div className="min-h-screen bg-white selection:bg-blue-600 selection:text-white">
            <Navbar onNavigate={handleNavigate} onDashboard={handleDashboard} onInvestor={handleInvestor} user={user} />
            <main className="flex flex-col bg-white">
                <Outlet />
            </main>
            <Footer onNavigate={handleNavigate} />
        </div>
    );
};

export default PublicLayout;
