import React from 'react';


import investorDiagram from '../assets/Investor-page-diagram.png';

const DashboardMockup: React.FC = () => {
  return (
    <div className="w-full max-w-7xl mx-auto py-12 px-6">
      <div className="flex flex-col md:flex-row items-center justify-between gap-12">

        {/* Image Section */}
        <div className="w-full md:w-2/3 relative aspect-video group perspective-1000">
          <div className="relative w-full h-full transform transition-transform duration-700 hover:scale-[1.02]">
            <div className="absolute inset-0 bg-blue-600/5 blur-3xl rounded-full opacity-50"></div>
            <img
              src="/Investor-page-diagram.png"
              alt="Investor Dashboard Preview"
              className="relative w-full h-full object-contain drop-shadow-2xl z-10"
            />
          </div>
        </div>

        {/* Text Section */}
        <div className="w-full md:w-1/3 text-center md:text-left space-y-4">
          <h2 className="text-xl md:text-2xl font-black leading-tight tracking-tight">
            <span className="bg-gradient-to-r from-slate-900 via-slate-800 to-blue-600 bg-clip-text text-transparent">
              Manage and grow investments in our platform
            </span>
          </h2>
          <div className="w-24 h-1.5 bg-gradient-to-r from-slate-900 to-blue-600 rounded-full mx-auto md:mx-0"></div>
        </div>

      </div>
    </div>
  );
};

export default DashboardMockup;