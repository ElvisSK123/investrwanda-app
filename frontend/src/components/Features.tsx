import * as React from 'react';
import { useState } from 'react';



const InvestorSteps = [
  { title: "Browse Deals", desc: "Explore projects across key sectors." },
  { title: "Filter & Sort", desc: "Find deals by ROI, sector, or specific location." },
  { title: "View Details", desc: "Access opportunities that have passed due diligence." },
  { title: "Contact Us", desc: "Communicate directly via encrypted channels." },
  { title: "Meet & Align", desc: "Book virtual meetings to discuss strategy." },
  { title: "Invest Securely", desc: "Fund projects safely." },
];

const Features: React.FC = () => {
  return (
    <section id="how-it-works" className="py-16 sm:py-24 md:py-32 relative bg-white overflow-hidden">
      <div className="max-w-5xl mx-auto px-4 sm:px-6">
        <div className="text-center mb-10 sm:mb-16">
          <h2 className="text-3xl sm:text-5xl md:text-7xl font-black text-slate-950 tracking-tighter leading-none mb-6 sm:mb-8">
            How it <span className="text-blue-600 italic">Works.</span>
          </h2>
        </div>

        <div className="relative min-h-0 sm:min-h-[600px]">
          <div
            className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6 md:gap-8 animate-in fade-in slide-in-from-bottom-8 duration-700"
          >
            {InvestorSteps.map((step, idx) => (
              <div
                key={idx}
                className="group relative bg-white border border-slate-100 p-6 sm:p-10 rounded-2xl sm:rounded-[3rem] hover:shadow-2xl hover:-translate-y-2 transition-all duration-700"
              >
                <div className="flex items-start justify-between mb-4 sm:mb-8">
                  <div className="text-3xl sm:text-5xl font-black text-slate-100 group-hover:text-blue-50 transition-colors duration-500">
                    {String(idx + 1).padStart(2, '0')}
                  </div>
                  <div className="w-10 h-10 rounded-xl bg-slate-50 border border-slate-100 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all duration-500">
                    <svg className="w-4 h-4 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M9 5l7 7-7 7" /></svg>
                  </div>
                </div>

                <h4 className="text-lg sm:text-2xl font-black text-slate-950 mb-2 sm:mb-3 tracking-tight leading-none group-hover:text-blue-600 transition-colors">
                  {step.title}
                </h4>
                <p className="text-sm sm:text-base text-slate-500 font-medium leading-relaxed">
                  {step.desc}
                </p>
              </div>
            ))}
          </div>
        </div>

        <div className="mt-12 sm:mt-24 text-center">
          <a
            href="/auth?role=investor&mode=signup"
            className="inline-block px-8 sm:px-14 py-4 sm:py-6 bg-slate-950 text-white rounded-2xl sm:rounded-[2rem] font-black text-base sm:text-lg hover:bg-blue-600 transition-all shadow-3xl active:scale-95"
          >
            Start Exploring Deals
          </a>
        </div>
      </div>
    </section>
  );
};

export default Features;