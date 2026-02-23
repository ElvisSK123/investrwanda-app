import React from 'react';

const InvestmentFlowIllustration: React.FC = () => {
  return (
    <div className="relative w-full h-full flex items-center justify-center overflow-hidden bg-slate-900 rounded-[4rem]">
      {/* Real-world Grounding: Kigali Skyline Image */}
      <div className="absolute inset-0 z-0">
        <img 
          src="https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?auto=format&fit=crop&q=80&w=1200" 
          alt="Kigali Skyline" 
          className="w-full h-full object-cover opacity-60 scale-110 group-hover:scale-100 transition-transform duration-[3000ms]"
        />
        {/* Darkening & Color Gradient Overlays */}
        <div className="absolute inset-0 bg-gradient-to-t from-slate-900 via-blue-900/40 to-transparent"></div>
        <div className="absolute inset-0 bg-blue-900/20 mix-blend-overlay"></div>
      </div>

      {/* Dynamic Data Engine Layer (SVG) */}
      <svg viewBox="0 0 800 1000" className="relative z-10 w-full h-full drop-shadow-[0_20px_50px_rgba(0,0,0,0.5)] transform transition-transform duration-1000">
        <defs>
          <linearGradient id="streakGrad" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#3b82f6" stopOpacity="0" />
            <stop offset="50%" stopColor="#60a5fa" stopOpacity="0.8" />
            <stop offset="100%" stopColor="#2563eb" stopOpacity="0" />
          </linearGradient>
          
          <linearGradient id="coreEnergy" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#60a5fa" />
            <stop offset="100%" stopColor="#2563eb" />
          </linearGradient>

          <filter id="hyperGlow">
            <feGaussianBlur stdDeviation="15" result="blur" />
            <feComposite in="SourceGraphic" in2="blur" operator="over" />
          </filter>

          <filter id="particleGlow">
            <feGaussianBlur stdDeviation="3" result="pblur" />
            <feComposite in="SourceGraphic" in2="pblur" operator="over" />
          </filter>
        </defs>

        {/* Neural Network Lines */}
        <g opacity="0.4">
          {[...Array(8)].map((_, i) => (
            <path
              key={`net-path-${i}`}
              d={`M${100 + i * 80} -100 C${400} 300, ${400} 400, 400 500`}
              fill="none"
              stroke="#60a5fa"
              strokeWidth="0.5"
              strokeDasharray="5 15"
            >
              <animate attributeName="stroke-dashoffset" from="100" to="0" dur={`${3 + i}s`} repeatCount="indefinite" />
            </path>
          ))}
        </g>

        {/* Orbital Elements */}
        <g transform="translate(400, 500)">
          <circle r="180" fill="none" stroke="white" strokeWidth="0.5" opacity="0.1" strokeDasharray="10 20">
             <animateTransform attributeName="transform" type="rotate" from="0" to="360" dur="20s" repeatCount="indefinite" />
          </circle>
          <circle r="240" fill="none" stroke="#60a5fa" strokeWidth="1" opacity="0.05" />
        </g>

        {/* The Central Pulse */}
        <g transform="translate(400, 500)">
          <circle r="80" fill="white" opacity="0.1" filter="url(#hyperGlow)">
            <animate attributeName="r" values="70;90;70" dur="3s" repeatCount="indefinite" />
          </circle>
          <circle r="50" fill="url(#coreEnergy)" filter="url(#hyperGlow)">
            <animate attributeName="opacity" values="0.6;1;0.6" dur="2s" repeatCount="indefinite" />
          </circle>
          <path d="M-12 -12 L12 12 M12 -12 L-12 12" stroke="white" strokeWidth="4" strokeLinecap="round" opacity="0.5" />
        </g>

        {/* Flow Particles */}
        <g>
          {[...Array(20)].map((_, i) => (
            <circle key={`particle-${i}`} r="1.5" fill="white" filter="url(#particleGlow)">
              <animateMotion
                dur={`${2 + Math.random() * 2}s`}
                repeatCount="indefinite"
                begin={`${i * 0.2}s`}
                path={`M${Math.random() * 800} -50 Q 400 250 400 500`}
              />
              <animate attributeName="opacity" values="0;1;0" dur="2s" repeatCount="indefinite" />
            </circle>
          ))}
        </g>

        {/* Growth Radiants (Exploding Upwards) */}
        <g transform="translate(400, 500)">
          {[...Array(12)].map((_, i) => {
            const angle = (i * 30 - 90) * (Math.PI / 180);
            const x2 = Math.cos(angle) * 400;
            const y2 = Math.sin(angle) * 400;
            return (
              <line
                key={`ray-${i}`}
                x1="0" y1="0" x2={x2} y2={y2}
                stroke="white" strokeWidth="1" opacity="0.1"
                strokeDasharray="5 10"
              >
                <animate attributeName="stroke-dashoffset" from="0" to="-100" dur="10s" repeatCount="indefinite" />
              </line>
            );
          })}
        </g>
      </svg>
      
      {/* Overlay HUDs - Refined for clarity over image */}
      <div className="absolute top-10 right-10 z-20 reveal-on-scroll">
        <div className="bg-white/10 backdrop-blur-2xl p-6 rounded-[2rem] border border-white/20 shadow-2xl">
          <p className="text-[10px] font-black text-blue-300 uppercase tracking-[0.3em] mb-2">Growth Index</p>
          <div className="flex items-center space-x-3">
            <span className="text-3xl font-black text-white tracking-tighter">94.2%</span>
            <div className="px-2 py-1 bg-green-500/20 rounded-lg flex items-center">
              <span className="text-[10px] text-green-400 font-bold">↑ 4.1</span>
            </div>
          </div>
        </div>
      </div>

      <div className="absolute bottom-12 left-12 z-20 reveal-on-scroll" style={{ transitionDelay: '400ms' }}>
        <div className="bg-slate-900/80 backdrop-blur-2xl p-6 border border-white/10 rounded-[2.5rem] shadow-2xl flex items-center space-x-5">
          <div className="w-12 h-12 bg-blue-600 rounded-2xl flex items-center justify-center shadow-lg shadow-blue-500/20 animate-pulse">
            <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path d="M13 10V3L4 14h7v7l9-11h-7z" strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round" /></svg>
          </div>
          <div>
            <p className="text-[10px] font-black text-blue-400 uppercase tracking-[0.3em] mb-1">Capital Velocity</p>
            <p className="text-base font-bold text-white tracking-tight">System Optimized</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default InvestmentFlowIllustration;