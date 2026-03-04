import * as React from 'react';
import elvisPic from '../../assets/elvis-pic.jpg';

const About: React.FC = () => {
  const teamMembers = [
    {
      name: "Elvis Kagaba",
      role: "Software Engineer / Founder",
      image: elvisPic
    }
  ];

  return (
    <div className="min-h-screen bg-white selection:bg-blue-600 selection:text-white">
      {/* Hero Section */}
      <section className="pt-28 sm:pt-36 md:pt-48 pb-12 sm:pb-20 px-4 sm:px-6 relative overflow-hidden">
        <div className="max-w-7xl mx-auto relative z-10">
          <div className="max-w-4xl space-y-8 sm:space-y-12 animate-in fade-in slide-in-from-left-8 duration-1000">

            <div className="space-y-6 sm:space-y-8 text-left">
              <div className="inline-block">
                <h5 className="font-black text-blue-600 text-[10px] uppercase tracking-[0.4em] mb-4">About Us</h5>
                <div className="h-1 w-12 bg-blue-600 rounded-full"></div>
              </div>

              <h1 className="text-3xl sm:text-4xl md:text-6xl font-black text-slate-950 leading-tight tracking-tighter">
                InvestRwanda: Connecting Capital with <br className="hidden md:block" />
                <span className="text-blue-600 italic">Rwanda’s Brightest Opportunities</span>
              </h1>

              <div className="space-y-6 max-w-3xl">
                <p className="text-base sm:text-xl text-slate-600 font-medium leading-relaxed">
                  InvestRwanda is a platform built to connect investors with Rwanda’s most promising and high-quality investment opportunities, providing structured, transparent, and professionally projects and deals. InvestRwanda simplifies the investment process while ensuring trust, transparency, and meaningful impact.
                </p>
              </div>
            </div>
          </div>
        </div>
        <div className="absolute top-0 right-0 w-1/4 h-full bg-slate-50/50 -z-10 skew-x-[-6deg] translate-x-1/2"></div>
      </section>

      {/* Mission Section */}
      <section className="py-12 sm:py-20 px-4 sm:px-6 bg-slate-50/30 border-y border-slate-100">
        <div className="max-w-7xl mx-auto">
          <div className="max-w-4xl text-left space-y-8">
            <h2 className="text-3xl md:text-4xl font-black text-slate-950 tracking-tight ">Mission</h2>
            <p className="text-2xl text-blue-600 font-bold tracking-tight leading-snug">
              Our mission is straightforward: make investing in Rwanda accessible and efficient.
            </p>
            <p className="text-lg text-slate-500 font-medium leading-relaxed max-w-3xl">
              We empowers investors by offering opportunities, verified financials with clear and accurate projections, direct access to meet and communicate, and professional risk management with transparent risks and structured investment terms. Our aim is to unlock Rwanda’s economic potential by connecting capital to the country’s most promising startups and businesses.
            </p>
          </div>
        </div>
      </section>


      {/* Vision Section */}
      <section className="py-12 sm:py-20 px-4 sm:px-6 bg-slate-50/30 border-y border-slate-100">
        <div className="max-w-7xl mx-auto">
          <div className="max-w-4xl text-left space-y-8">
            <h2 className="text-2xl md:text-3xl font-black text-slate-950 tracking-tight ">Vision</h2>
            <p className="text-lg text-slate-500 font-medium leading-relaxed max-w-3xl">
              Our vision is to make InvestRwanda the leading trusted investment platform connecting local and international investors to Rwanda’s most promising, transparent, and professionally structured opportunities, enabling efficient capital deployment, sustainable economic growth, and long-term value creation for investors, entrepreneurs, and the broader national economy.
            </p>
          </div>
        </div>
      </section>

      {/* Meet Our Team Section */}
      <section className="py-16 sm:py-24 md:py-32 px-4 sm:px-6 bg-white relative overflow-hidden">
        <div className="max-w-7xl mx-auto relative z-10">
          <div className="mb-10 sm:mb-20 text-left">
            <h2 className="text-3xl sm:text-5xl font-black text-slate-950 tracking-tight">Meet Our Team</h2>
          </div>

          {/* Grid Layout for Team */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8 sm:gap-16 items-start">
            {teamMembers.map((member, idx) => (
              <div key={idx} className="flex flex-col space-y-4 group animate-in fade-in slide-in-from-bottom-8 duration-700">
                {/* Framed Photo */}
                <div className="w-56 aspect-[3/4] relative transition-transform duration-500 group-hover:-translate-y-2">
                  <div className="w-full h-full rounded-[2rem] overflow-hidden shadow-2xl">
                    <img
                      src={member.image}
                      alt={member.name}
                      className="w-full h-full object-cover grayscale group-hover:grayscale-0 group-hover:scale-105 transition-all duration-1000"
                    />
                  </div>
                </div>

                {/* Name and Role (Separated from photo) */}
                <div className="text-left space-y-2 px-0">
                  <h4 className="text-3xl font-black text-slate-950 tracking-tighter">{member.name}</h4>
                  <div className="w-12 h-1 bg-blue-600 rounded-full mb-4"></div>
                  <p className="text-blue-600 font-black text-sm tracking-tight">
                    {member.role}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

    </div>
  );
};

export default About;
