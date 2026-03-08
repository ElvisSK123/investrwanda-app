import * as React from 'react';

import DashboardMockup from './DashboardMockup.tsx';
import { CATEGORIES } from '../../constants';

interface HeroProps {
  onEnterMarketplace?: () => void;
}

const Hero: React.FC<HeroProps> = ({ onEnterMarketplace }) => {
  return (
    <section className="relative flex flex-col items-center pt-24 sm:pt-32 md:pt-40 pb-8 sm:pb-12 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 text-center z-10 space-y-6 sm:space-y-8 mb-8 sm:mb-12">
        <div className="space-y-4">
          <h1 className="text-4xl sm:text-5xl md:text-8xl font-black text-slate-950 leading-[1.15] sm:leading-[1.1] md:leading-[1] tracking-tight">
            Invest in Rwanda <br />
            <span className="gradient-text italic pr-2 sm:pr-4 inline-block">Discover Opportunities</span>
          </h1>
          <p className="text-base sm:text-xl md:text-2xl text-slate-500 max-w-2xl mx-auto font-medium leading-relaxed mt-4 sm:mt-6">
            A gateway to connect investors with investment opportunities
          </p>
        </div>
      </div>

      <div className="w-full relative z-10">
        <DashboardMockup />

        <div className="mt-20 w-full overflow-hidden relative">
          <div className="text-center mb-8">
            <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.5em]">Global Opportunity</p>
          </div>

          <div className="mask-edges relative">
            <div className="flex animate-marquee-fast whitespace-nowrap gap-4 items-center">
              {[...CATEGORIES, ...CATEGORIES, ...CATEGORIES].map((cat, idx) => (
                <div
                  key={idx}
                  className="inline-flex items-center px-4 py-2 group cursor-default"
                >
                  <span className="text-[13px] font-black text-slate-900 tracking-tight border-b-2 border-transparent hover:border-blue-600 transition-colors duration-300">
                    {cat}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Hero;