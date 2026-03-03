import * as React from 'react';
import { Outlet, useNavigate } from 'react-router-dom';
import Navbar from '../components/shared/Navbar';
import Footer from '../components/shared/Footer';
import { AppView } from '../types';

const PublicLayout: React.FC = () => {
    const navigate = useNavigate();

    const handleNavigate = (view: AppView) => {
        window.scrollTo(0, 0);
        switch (view) {
            case AppView.LANDING: navigate('/home'); window.scrollTo(0, 0); break;
            case AppView.MARKETPLACE: navigate('/home/marketplace'); window.scrollTo(0, 0); break;
            case AppView.ABOUT: navigate('/home/about'); window.scrollTo(0, 0); break;
            case AppView.DASHBOARD: navigate('/founder'); window.scrollTo(0, 0); break;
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
            case AppView.PRIVACY_POLICY: navigate('/home/privacy-policy'); window.scrollTo(0, 0); break;
            case AppView.TERMS_AND_CONDITIONS: navigate('/home/terms-and-conditions'); window.scrollTo(0, 0); break;
        }
    };

    const handleDashboard = () => {
        window.scrollTo(0, 0);
        navigate('/founder');
    };

    const handleInvestor = () => {
        window.scrollTo(0, 0);
        navigate('/investor');
    };

    return (
        <div className="min-h-screen bg-white selection:bg-blue-600 selection:text-white">
            <Navbar onNavigate={handleNavigate} onDashboard={handleDashboard} onInvestor={handleInvestor} />
            <main className="flex flex-col bg-white">
                <Outlet />
            </main>
            <Footer onNavigate={handleNavigate} />
        </div>
    );
};

export default PublicLayout;
