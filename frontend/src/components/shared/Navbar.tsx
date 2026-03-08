import * as React from 'react';
import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { AppView } from '../../types';
import Logo from '../../components/shared/Logo';

interface NavbarProps {
  onNavigate: (view: AppView) => void;
  onDashboard: () => void;
  onInvestor: () => void;
  user?: any;
}

const Navbar: React.FC<NavbarProps> = ({ onNavigate, onDashboard, onInvestor, user }) => {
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
      className={`fixed top-0 left-0 right-0 z-[100] transition-all duration-700 ease-in-out ${isScrolled
        ? 'bg-white/70 backdrop-blur-2xl border-b border-white/20 py-2.5 shadow-[0_8px_32px_0_rgba(31,38,135,0.07)]'
        : 'bg-white/10 backdrop-blur-md border-b border-white/10 py-4'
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
        <div className="hidden lg:flex items-center space-x-3 lg:space-x-4 shrink-0">


          {user ? (
            <button
              onClick={() => onInvestor()}
              className="px-6 lg:px-8 py-3 text-[10px] lg:text-xs font-black bg-blue-600 text-white rounded-full hover:bg-blue-700 shadow-lg shadow-blue-900/10 transition-all active:scale-95 whitespace-nowrap"
            >
              Investor Dashboard
            </button>
          ) : (
            <button
              onClick={() => navigate('/auth?role=investor')}
              className="px-6 lg:px-8 py-3 text-[10px] lg:text-xs font-black bg-slate-950 text-white rounded-full hover:bg-blue-600 shadow-lg shadow-slate-900/10 transition-all active:scale-95 whitespace-nowrap"
            >
              Invest Now
            </button>
          )}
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

      {/* Mobile Full-Screen Menu Overlay */}
      {isMenuOpen && (
        <div
          className="lg:hidden fixed inset-0 z-[200] bg-white/95 h-[100dvh] w-full flex flex-col animate-in fade-in zoom-in-95 duration-200"
          style={{ backdropFilter: 'blur(24px)', WebkitBackdropFilter: 'blur(24px)' }}
        >
          {/* Header */}
          <div className="flex items-center justify-end px-6 py-5">
            <button
              onClick={() => setIsMenuOpen(false)}
              className="w-12 h-12 flex items-center justify-center rounded-full bg-slate-50 hover:bg-slate-100 transition-colors"
              aria-label="Close menu"
            >
              <svg className="w-6 h-6 text-slate-800" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>

          {/* Centered Content */}
          <div className="flex-1 flex flex-col items-center justify-center px-8 pb-24">
            <nav className="flex flex-col items-center space-y-1 w-full max-w-xs">
              {[
                { label: 'Home', view: AppView.LANDING },
                { label: 'Opportunities', view: AppView.MARKETPLACE },
                { label: 'About Us', view: AppView.ABOUT },
              ].map(item => (
                <button
                  key={item.label}
                  onClick={() => { onNavigate(item.view); setIsMenuOpen(false); }}
                  className="w-full py-2.5 text-center text-3xl font-black text-slate-800 hover:text-blue-600 transition-colors tracking-tight"
                >
                  {item.label}
                </button>
              ))}

              <div className="w-full pt-4">
                {user ? (
                  <button
                    onClick={() => { onInvestor(); setIsMenuOpen(false); }}
                    className="w-full py-4 bg-blue-600 text-white font-black text-lg rounded-full shadow-2xl shadow-blue-900/20 hover:bg-blue-700 active:scale-[0.98] transition-all"
                  >
                    Investor Dashboard
                  </button>
                ) : (
                  <button
                    onClick={() => { navigate('/auth?role=investor'); setIsMenuOpen(false); }}
                    className="w-full py-4 bg-slate-950 text-white font-black text-lg rounded-full shadow-2xl shadow-slate-900/20 hover:bg-blue-600 active:scale-[0.98] transition-all"
                  >
                    Invest Now
                  </button>
                )}
              </div>
            </nav>
          </div>
        </div>
      )}
    </nav>
  );
};

export default Navbar;
