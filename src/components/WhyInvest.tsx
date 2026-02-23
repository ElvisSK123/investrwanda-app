import React from 'react';

const WhyInvest: React.FC = () => {
  const cards = [
    {
      title: "Sustained Economic Growth",
      description: "Rwanda offers consistent economic growth, a stable economy, and expanding markets that create strong and sustainable profit opportunities.",
      color: "#2563eb", // blue-600
    },
    {
      title: "Robust Governance & Stability",
      description: "The country provides a secure, politically stable, and transparent environment supported by strong rule of law and reliable institutions.",
      color: "#3b82f6", // blue-500
    },
    {
      title: "Strategic Market Access",
      description: "Rwanda serves as a gateway to regional and global markets, offering access to integrated trade networks and millions of consumers.",
      color: "#6366f1", // indigo-500
    },
    {
      title: "Investor-Friendly Business Climate",
      description: "Enjoy full foreign ownership, simple regulations, and a fast, efficient system designed to help your business grow and scale.",
      color: "#10b981", // emerald-500
    }
  ];

  return (
    <section id="why-invest" className="py-24 bg-white border-t border-slate-100">
      <div className="max-w-7xl mx-auto px-6">
        <div className="text-center mb-16">
          <h2 className="text-4xl md:text-6xl font-black text-slate-900 tracking-tight leading-tight mb-6">
            Why Invest in <span className="text-blue-600">Rwanda</span>
          </h2>
          <p className="text-lg text-slate-600 max-w-2xl mx-auto font-medium leading-relaxed">
            Discover a landscape of stability, innovation, and exponential growth in the heart of Africa.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          {cards.map((card, idx) => (
            <div
              key={idx}
              className="bg-white p-8 rounded-2xl shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-500 border border-slate-100 flex flex-col h-full"
            >
              <div
                className="w-12 h-1.5 rounded-full mb-6"
                style={{ backgroundColor: card.color }}
              ></div>
              <h3 className="text-xl font-bold text-slate-900 mb-4 tracking-tight leading-snug">
                {card.title}
              </h3>
              <p className="text-slate-600 text-sm font-medium leading-relaxed flex-grow">
                {card.description}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default WhyInvest;