import React from 'react';

const FEATURES = [
  {
    title: "Verified Investment Listings",
    desc: "Every listing is vetted for financial accuracy and legal compliance.",
    icon: "✅"
  },
  {
    title: "Secure Communication",
    desc: "End-to-end encrypted messaging between Founders and Investors.",
    icon: "💬"
  },
  {
    title: "Institutional Review",
    desc: "Integrated with RDB (Rwanda Development Board) for regulatory ease.",
    icon: "🏛️"
  },
  {
    title: "Financial Transparency",
    desc: "Audited financial reports and document vaults for due diligence.",
    icon: "📊"
  },
  {
    title: "Smart Search & Filters",
    desc: "AI-driven matching based on ROI, sector, and risk appetite.",
    icon: "🔍"
  },
  {
    title: "Dashboard Analytics",
    desc: "Real-time tracking of interest, engagement, and portfolio growth.",
    icon: "📈"
  }
];

const KeyFeatures: React.FC = () => {
  return (
    <section id="key-features" className="py-32 relative overflow-hidden bg-slate-50/50">
      <div className="max-w-7xl mx-auto px-6">
        <div className="text-center mb-20">
          <h5 className="font-black text-blue-600 text-[10px] uppercase tracking-[0.4em] mb-6">Capabilities</h5>
          <h2 className="text-5xl md:text-7xl font-black text-slate-950 tracking-tighter leading-none mb-8">
            Built for <span className="text-blue-600 italic">Trust.</span>
          </h2>
          <p className="text-xl text-slate-500 max-w-2xl mx-auto font-medium leading-relaxed">
            Our technology stack is engineered to handle high-value transactions with transparency and speed.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {FEATURES.map((feature, idx) => (
            <div 
              key={idx} 
              className="group bg-white border border-slate-100 p-10 rounded-[3rem] shadow-sm hover:shadow-2xl hover:-translate-y-2 transition-all duration-700"
            >
              <div className="w-14 h-14 bg-slate-50 rounded-2xl flex items-center justify-center text-2xl mb-8 group-hover:bg-blue-600 group-hover:text-white transition-all duration-500">
                {feature.icon}
              </div>
              <h3 className="text-xl font-black text-slate-950 mb-3 tracking-tight group-hover:text-blue-600 transition-colors">
                {feature.title}
              </h3>
              <p className="text-slate-500 font-medium leading-relaxed text-sm">
                {feature.desc}
              </p>
              
              <div className="mt-8 pt-8 border-t border-slate-50 flex items-center text-blue-600 font-black text-[10px] uppercase tracking-widest opacity-0 group-hover:opacity-100 transition-opacity duration-500">
                Learn More
                <svg className="w-3 h-3 ml-2" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path d="M9 5l7 7-7 7" strokeWidth={3} strokeLinecap="round" strokeLinejoin="round"/></svg>
              </div>
            </div>
          ))}
        </div>

        {/* Identity & Trust System Feature Highight */}
        <div className="mt-20">
          <div className="bg-slate-950 rounded-[4rem] p-12 lg:p-20 relative overflow-hidden group">
            <div className="absolute top-0 right-0 w-1/2 h-full bg-gradient-to-l from-blue-600/20 to-transparent pointer-events-none"></div>
            <div className="relative z-10 grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
              <div>
                <div className="inline-flex px-4 py-1.5 bg-blue-600/20 border border-blue-500/30 rounded-full text-blue-400 text-[10px] font-black uppercase tracking-widest mb-6">
                  Core Security
                </div>
                <h3 className="text-4xl md:text-5xl font-black text-white mb-6 tracking-tight leading-none">
                  Secure Identity & <br />
                  <span className="text-blue-500 italic">Trust System.</span>
                </h3>
                <p className="text-slate-400 text-lg font-medium leading-relaxed mb-10">
                  We utilize biometric verification and multi-factor authentication to ensure every participant on the platform is exactly who they claim to be. 
                </p>
                <div className="flex flex-wrap gap-4">
                  {["Biometric ID", "KYC/AML Vetted", "256-bit Encryption"].map((tag) => (
                    <div key={tag} className="px-5 py-2 bg-white/5 border border-white/10 rounded-xl text-white font-bold text-xs">
                      {tag}
                    </div>
                  ))}
                </div>
              </div>
              <div className="flex justify-center">
                 <div className="w-full max-w-xs aspect-square bg-gradient-to-tr from-blue-600 to-indigo-500 rounded-[3rem] shadow-3xl rotate-3 group-hover:rotate-0 transition-transform duration-1000 flex items-center justify-center p-1">
                    <div className="w-full h-full bg-slate-950 rounded-[2.8rem] flex items-center justify-center relative overflow-hidden">
                       <div className="absolute inset-0 bg-blue-600/10 animate-pulse"></div>
                       <svg className="w-24 h-24 text-white opacity-20" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" strokeWidth={1} strokeLinecap="round" strokeLinejoin="round"/></svg>
                       <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-32 h-32 border-2 border-blue-500/30 rounded-full animate-ping"></div>
                    </div>
                 </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default KeyFeatures;