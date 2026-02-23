import * as React from 'react';

import { INVESTOR_STEPS } from '../../constants';
import DashboardMockup from './DashboardMockup.tsx';

const HowItWorks: React.FC = () => {
  return (
    <section id="how-it-works" className="py-24 relative overflow-hidden">
      <div className="max-w-7xl mx-auto px-6">
        <div className="flex flex-col items-center text-center mb-16 space-y-8 reveal-on-scroll">
          <div className="max-w-3xl">
            <h3 className="text-4xl md:text-6xl font-black text-white tracking-tight leading-tight uppercase">
              Invest in Rwanda <br />
              <span className="italic pr-4 inline-block text-blue-500">Discover Opportunities</span>
            </h3>
          </div>
        </div>

        <div className="reveal-on-scroll">
          <DashboardMockup />
        </div>

        <div className="relative mt-20">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 relative z-10">
            {INVESTOR_STEPS.map((step, idx) => (
              <div
                key={idx}
                className="reveal-on-scroll group relative bg-white/5 border border-white/10 p-10 rounded-[3rem] shadow-sm hover:border-blue-500/30 transition-all duration-700 hover:-translate-y-1"
                style={{ transitionDelay: `${idx * 150}ms` }}
              >
                <div className="w-14 h-14 bg-slate-900 border border-white/10 text-white rounded-[1.2rem] flex items-center justify-center font-black text-xl mb-8 shadow-lg group-hover:bg-blue-600 transition-all">
                  {idx + 1}
                </div>
                <h4 className="text-xl font-black text-white mb-3 tracking-tight">{step.title}</h4>
                <p className="text-slate-400 text-sm font-medium leading-relaxed group-hover:text-slate-300">{step.description}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};

export default HowItWorks;