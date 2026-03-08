import React from 'react';

const Sparkline: React.FC<{ color: string; delay: number }> = ({ color, delay }) => (
  <svg viewBox="0 0 100 40" className="w-full h-12 opacity-30 group-hover:opacity-100 transition-opacity duration-700">
    <path
      d="M0 35 Q 20 35, 40 20 T 80 10 T 100 5"
      fill="none"
      stroke={color}
      strokeWidth="2"
      strokeLinecap="round"
      className="animate-draw"
      style={{ animationDelay: `${delay}ms` }}
    />
    <style>{`
      @keyframes draw {
        from { stroke-dasharray: 0 1000; }
        to { stroke-dasharray: 1000 1000; }
      }
      .animate-draw {
        animation: draw 2s ease-out forwards;
      }
    `}</style>
  </svg>
);

const WhyInvest: React.FC = () => {
  const cards = [
    {
      title: "Fast-Growing Economy",
      description: "Rwanda is one of Africa’s fastest-growing economies with 7–8% GDP growth.",
      bullets: [
        "Stable inflation and a thriving banking system.",
        "A young, dynamic workforce (64.5% under 30)."
      ],
      color: "#2563eb"
    },
    {
      title: "Business-Friendly & Low-Risk",
      description: "Ranked top 3 in Africa for ease of doing business with political stability.",
      bullets: [
        "Zero tolerance for corruption.",
        "Transparent regulations and low crime rates."
      ],
      color: "#3b82f6"
    },
    {
      title: "Regional Market Access",
      description: "Access a market of 10.5M in Rwanda and 125M+ in the EAC Common Market.",
      bullets: [
        "Strategic location and well-connected infrastructure.",
        "Emerging hub for trade and aviation."
      ],
      color: "#6366f1"
    },
    {
      title: "Untapped Opportunities",
      description: "High-potential sectors like Infrastructure, ICT, Energy, and Manufacturing.",
      bullets: [
        "Government support through RIEPA and SEZs.",
        "Early-stage opportunities with strong growth potential."
      ],
      color: "#10b981"
    }
  ];

  return (
    <section id="why-invest" className="py-16 sm:py-24 md:py-32 relative bg-white overflow-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="text-center mb-12 sm:mb-20">
          <h2 className="text-3xl sm:text-5xl md:text-7xl font-black text-slate-950 tracking-tighter leading-none mb-4 sm:mb-6">
            Why Invest in <span className="text-blue-600 italic">Rwanda?</span>
          </h2>
          <p className="text-base sm:text-xl text-slate-500 max-w-2xl mx-auto font-medium">
            Discover a landscape of stability, innovation, and exponential growth in the heart of Africa.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
          {cards.map((card, idx) => (
            <div
              key={idx}
              className="group relative bg-white border border-slate-100 p-6 sm:p-8 rounded-2xl sm:rounded-[3rem] hover:shadow-2xl hover:-translate-y-2 transition-all duration-700 flex flex-col h-full min-h-0 sm:min-h-[380px]"
            >
              <div className="flex-1">
                <h3 className="text-xl font-black text-slate-950 mb-4 tracking-tight leading-tight group-hover:text-blue-600 transition-colors">
                  {card.title}
                </h3>

                <p className="text-sm text-slate-500 font-bold leading-relaxed mb-6">
                  {card.description}
                </p>

                <ul className="space-y-3">
                  {card.bullets.map((bullet, bIdx) => (
                    <li key={bIdx} className="flex items-start gap-2">
                      <div className="mt-1.5 w-1 h-1 rounded-full bg-blue-600 shrink-0" />
                      <span className="text-[13px] text-slate-500 font-medium leading-snug">{bullet}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="pt-8 border-t border-slate-50 mt-auto">
                <Sparkline color={card.color} delay={idx * 300} />
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default WhyInvest;