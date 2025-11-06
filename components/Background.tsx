import React from 'react';

const Background: React.FC = () => {
  return (
    <div className="fixed inset-0 -z-10 overflow-hidden">
      {/* Dots */}
      <div className="absolute top-[10%] left-[10%] w-0.5 h-0.5 bg-cyan-400 rounded-full shadow-[0_0_10px_2px_#00c9a7]"></div>
      <div className="absolute top-[50%] left-[20%] w-1 h-1 bg-cyan-400 rounded-full shadow-[0_0_15px_3px_#00c9a7]"></div>
      <div className="absolute top-[25%] left-[70%] w-0.5 h-0.5 bg-cyan-400 rounded-full shadow-[0_0_8px_1px_#00c9a7]"></div>
      <div className="absolute top-[80%] left-[85%] w-1.5 h-1.5 bg-cyan-400 rounded-full shadow-[0_0_20px_4px_#00c9a7]"></div>
      <div className="absolute top-[90%] left-[30%] w-1 h-1 bg-cyan-400 rounded-full shadow-[0_0_12px_2px_#00c9a7]"></div>
      <div className="absolute top-[5%] left-[95%] w-0.5 h-0.5 bg-cyan-400 rounded-full shadow-[0_0_10px_2px_#00c9a7]"></div>
       <div className="absolute top-[60%] left-[5%] w-1 h-1 bg-gray-600 rounded-full"></div>
       <div className="absolute top-[35%] left-[40%] w-0.5 h-0.5 bg-gray-600 rounded-full"></div>

      {/* Lines */}
      <div className="absolute top-[29%] left-[39%] w-[32%] h-px bg-gradient-to-r from-cyan-400/0 via-cyan-400/30 to-cyan-400/0 transform -rotate-12"></div>
      <div className="absolute top-[50%] left-[20%] w-[65%] h-px bg-gradient-to-r from-cyan-400/0 via-cyan-400/30 to-cyan-400/0 transform rotate-6"></div>
       <div className="absolute top-[20%] left-[10%] w-[20%] h-px bg-gradient-to-r from-gray-500/0 via-gray-500/20 to-gray-500/0 transform rotate-45"></div>
       <div className="absolute top-[70%] left-[30%] w-[55%] h-px bg-gradient-to-r from-gray-500/0 via-gray-500/20 to-gray-500/0 transform -rotate-12"></div>
    </div>
  );
};

export default Background;
