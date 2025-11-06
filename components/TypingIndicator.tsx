import React from 'react';

const AiAvatar: React.FC = () => (
    <div className="w-8 h-8 rounded-full bg-cyan-400 flex items-center justify-center text-black font-bold text-sm flex-shrink-0">
      N
    </div>
  );

const TypingIndicator: React.FC = () => {
  return (
    <div className="flex justify-start items-start gap-3">
        <AiAvatar />
        <div className="bg-[#2c3e50]/60 px-4 py-3 rounded-2xl shadow-md flex items-center space-x-1.5">
            <span className="w-2 h-2 bg-gray-400 rounded-full animate-bounce delay-0"></span>
            <span className="w-2 h-2 bg-gray-400 rounded-full animate-bounce delay-200"></span>
            <span className="w-2 h-2 bg-gray-400 rounded-full animate-bounce delay-400"></span>
        </div>
    </div>
  );
};

export default TypingIndicator;
