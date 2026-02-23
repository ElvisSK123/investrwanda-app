import * as React from 'react';
import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { AppView } from '../../types';
import Logo from '../../components/shared/Logo';

interface NavbarProps {
  onNavigate: (view: AppView) => void;
  onDashboard: () => void;
  onInvestor: () => void;
}

const Navbar: React.FC<NavbarProps> = ({ onNavigate, onDashboard, onInvestor }) => {
  const navigate = useNavigate();
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 20);
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <nav
      className={`fixed top-0 left-0 right-0 z-[100] transition-all duration-500 ease-in-out ${isScrolled
        ? 'bg-white/95 backdrop-blur-2xl border-b border-slate-100 py-2.5 shadow-lg shadow-slate-200/20'
        : 'bg-white/40 backdrop-blur-md border-b border-white/20 py-4'
        }`}
    >
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 flex justify-between items-center">
        {/* Logo Section */}
        <Logo onClick={() => onNavigate(AppView.LANDING)} />

        {/* Desktop & Tablet Menu (Lg screens) */}
        <div className="hidden lg:flex items-center space-x-8 xl:space-x-12 text-[10px] xl:text-[11px] font-black uppercase tracking-[0.2em] text-slate-600">
          <button
            onClick={() => onNavigate(AppView.LANDING)}
            className="hover:text-blue-600 transition-colors relative group py-2"
          >
            Home
            <span className="absolute bottom-0 left-0 w-0 h-[2px] bg-blue-600 transition-all duration-300 group-hover:w-full"></span>
          </button>
          <button
            onClick={() => onNavigate(AppView.MARKETPLACE)}
            className="hover:text-blue-600 transition-colors relative group py-2"
          >
            Opportunities
            <span className="absolute bottom-0 left-0 w-0 h-[2px] bg-blue-600 transition-all duration-300 group-hover:w-full"></span>
          </button>
          <button
            onClick={() => onNavigate(AppView.ABOUT)}
            className="hover:text-blue-600 transition-colors relative group py-2"
          >
            About us
            <span className="absolute bottom-0 left-0 w-0 h-[2px] bg-blue-600 transition-all duration-300 group-hover:w-full"></span>
          </button>
        </div>

        {/* Action Buttons (Tablet & Desktop) */}
        <div className="hidden md:flex items-center space-x-3 lg:space-x-4 shrink-0">


          <button
            onClick={() => navigate('/auth?role=investor')}
            className="px-6 lg:px-8 py-3 text-[10px] lg:text-xs font-black bg-slate-950 text-white rounded-full hover:bg-blue-600 shadow-lg shadow-slate-900/10 transition-all active:scale-95 whitespace-nowrap"
          >
            Invest Now
          </button>
        </div>

        {/* Mobile & Tablet Toggle (Smaller than Desktop) */}
        <div className="flex lg:hidden items-center space-x-4">
          {/* Hide dashboard button on very small phones, show on tablets (md) */}


          <button
            className="text-slate-950 p-2 hover:bg-slate-50 rounded-xl transition-colors"
            onClick={() => setIsMenuOpen(!isMenuOpen)}
            aria-label="Toggle menu"
          >
            <div className="w-6 h-6 flex flex-col justify-center space-y-1.5">
              <span className={`block h-0.5 w-6 bg-slate-950 rounded-full transition-all duration-300 ${isMenuOpen ? 'rotate-45 translate-y-2' : ''}`}></span>
              <span className={`block h-0.5 w-4 bg-slate-950 rounded-full transition-all duration-300 ${isMenuOpen ? 'opacity-0' : ''}`}></span>
              <span className={`block h-0.5 w-6 bg-slate-950 rounded-full transition-all duration-300 ${isMenuOpen ? '-rotate-45 -translate-y-2' : ''}`}></span>
            </div>
          </button>
        </div>
      </div>

      {/* Mobile Menu Overlay */}
      {isMenuOpen && (
        <div className="lg:hidden absolute top-full left-0 right-0 bg-white border-b border-slate-100 shadow-2xl animate-in fade-in slide-in-from-top-4 duration-300 overflow-hidden">
          <div className="flex flex-col p-6 sm:p-10 space-y-6">
            <button
              onClick={() => { onNavigate(AppView.LANDING); setIsMenuOpen(false); }}
              className="text-3xl font-black text-slate-950 tracking-tighter text-left hover:text-blue-600 transition-colors"
            >
              Home
            </button>
            <button
              onClick={() => { onNavigate(AppView.MARKETPLACE); setIsMenuOpen(false); }}
              className="text-3xl font-black text-slate-950 tracking-tighter text-left hover:text-blue-600 transition-colors"
            >
              Opportunities
            </button>
            <button
              onClick={() => { onNavigate(AppView.ABOUT); setIsMenuOpen(false); }}
              className="text-3xl font-black text-slate-950 tracking-tighter text-left hover:text-blue-600 transition-colors"
            >
              About us
            </button>

            <div className="pt-8 border-t border-slate-50 flex flex-col space-y-4">

              <button
                onClick={() => { onNavigate(AppView.MARKETPLACE); setIsMenuOpen(false); }}
                className="w-full py-5 bg-blue-600 text-white font-black text-[11px] uppercase tracking-widest rounded-2xl shadow-xl shadow-blue-500/30 active:scale-[0.98] transition-all"
              >
                Explore Marketplace
              </button>
            </div>
          </div>
        </div>
      )}
    </nav>
  );
};

export default Navbar;
