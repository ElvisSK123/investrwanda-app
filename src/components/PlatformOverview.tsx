import React from 'react';

const PlatformOverview: React.FC = () => {
  const pillars = [
    {
      title: "What we do",
      description: "InvestRwanda is the official gateway for discovering high-impact, institutional-grade investment opportunities across Rwanda.",
      icon: "🌍"
    },
    {
      title: "Who it is for",
      description: "Designed for global institutional investors, venture capitalists, and ambitious Rwandan entrepreneurs seeking growth capital.",
      icon: "🤝"
    },
    {
      title: "Why Trust us",
      description: "Backed by rigorous due diligence and integrated with national regulatory frameworks like the RDB for maximum security.",
      icon: "🛡️"
    }
  ];

  return (
    <section id="platform-overview" className="py-32 relative overflow-hidden glass-background border-y border-slate-100">
      <div className="max-w-7xl mx-auto px-6">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-20 items-center">
          <div>
            <h5 className="font-black text-blue-600 text-[10px] uppercase tracking-[0.4em] mb-6">Introduction</h5>
            <h2 className="text-5xl md:text-7xl font-black text-slate-950 tracking-tighter leading-none mb-10">
              The Engine of <br />
              <span className="text-blue-600 italic">Rwandan Progress.</span>
            </h2>
            <p className="text-xl text-slate-500 font-medium leading-relaxed mb-12">
              We provide a transparent, secure, and efficient ecosystem where capital meets vision. Our platform streamlines the entire investment lifecycle from discovery to deal closure.
            </p>
            <div className="space-y-8">
              {pillars.map((pillar, idx) => (
                <div key={idx} className="flex items-start space-x-6 group">
                  <div className="w-14 h-14 bg-white rounded-2xl flex items-center justify-center text-2xl shadow-sm border border-slate-100 group-hover:scale-110 transition-transform duration-500">
                    {pillar.icon}
                  </div>
                  <div>
                    <h4 className="text-lg font-black text-slate-950 mb-1">{pillar.title}</h4>
                    <p className="text-slate-500 text-sm font-medium leading-relaxed max-w-md">{pillar.description}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
          
          <div className="relative">
            <div className="aspect-square bg-gradient-to-br from-blue-600 to-indigo-700 rounded-[4rem] relative overflow-hidden shadow-3xl group">
              <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?auto=format&fit=crop&q=80&w=1200')] bg-cover bg-center opacity-40 mix-blend-overlay group-hover:scale-110 transition-transform duration-[4000ms]"></div>
              <div className="absolute inset-0 flex flex-col justify-end p-16">
                <div className="bg-white/10 backdrop-blur-2xl border border-white/20 p-8 rounded-[2.5rem] shadow-2xl">
                  <p className="text-white font-black text-2xl mb-4 tracking-tight leading-tight">
                    "A transformative platform for the East African corridor."
                  </p>
                  <div className="flex items-center space-x-4">
                    <div className="w-10 h-10 rounded-full bg-blue-500/20 border border-white/20"></div>
                    <div>
                      <p className="text-white text-xs font-bold">Institutional Insight</p>
                      <p className="text-white/60 text-[10px] uppercase font-black tracking-widest">Market Analysis 2025</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
            {/* Floating decorative elements */}
            <div className="absolute -top-10 -right-10 w-40 h-40 bg-blue-400/10 blur-3xl rounded-full"></div>
            <div className="absolute -bottom-10 -left-10 w-40 h-40 bg-indigo-400/10 blur-3xl rounded-full"></div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default PlatformOverview;