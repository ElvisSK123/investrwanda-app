import React from 'react';
import { useNavigate } from 'react-router-dom';
import Hero from '../../components/Hero';
import Features from '../../components/Features';
import WhyInvest from '../../components/WhyInvestinrwanda';
import FAQ from '../../components/FAQ';

/**
 * Public Home/Landing Page
 * Combines Hero, WhyInvest, and Features sections
 */
const Home: React.FC = () => {
    const navigate = useNavigate();

    const openMarketplace = () => {
        window.scrollTo(0, 0);
        navigate('/Opportunities');
    };



    return (
        <>
            <Hero onEnterMarketplace={openMarketplace} />
            <div className="bg-white">
                <WhyInvest />
                <Features />
                <FAQ />
            </div>
            <section className="py-12 sm:py-16 md:py-24 px-4 sm:px-6 bg-white">
                <div className="max-w-6xl mx-auto bg-slate-950 rounded-3xl sm:rounded-[3rem] md:rounded-[5rem] relative overflow-hidden shadow-2xl group">
                    <div className="absolute inset-0 bg-gradient-to-br from-blue-600/20 via-transparent to-indigo-600/10 group-hover:opacity-100 transition-opacity duration-1000 opacity-70"></div>
                    <div className="relative z-10 py-14 sm:py-20 md:py-28 px-6 sm:px-8 md:px-20 text-center flex flex-col items-center">
                        <h3 className="text-3xl sm:text-5xl md:text-8xl font-black text-white mb-6 sm:mb-10 tracking-tighter leading-none">
                            Own the <span className="text-blue-500 italic">Upside.</span>
                        </h3>
                        <p className="text-base sm:text-xl text-slate-400 max-w-2xl mb-8 sm:mb-14 font-medium leading-relaxed">
                            We invite global capital to join Rwanda's industrial and tech renaissance. Secure your position in Africa's most transparent marketplace.
                        </p>
                        <div className="flex flex-col sm:flex-row items-center justify-center gap-4 sm:gap-6 w-full max-w-lg">
                            <button
                                onClick={() => navigate('/auth?role=investor')}
                                className="w-full sm:w-auto px-8 sm:px-12 py-4 sm:py-6 bg-blue-600 text-white font-black rounded-2xl sm:rounded-[2rem] hover:bg-blue-500 transition-all active:scale-95 shadow-2xl"
                            >
                                Start Investing
                            </button>

                        </div>
                    </div>
                </div>
            </section>
        </>
    );
};

export default Home;
