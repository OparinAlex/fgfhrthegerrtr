import React from 'react';

interface LiveTranscriptProps {
  transcript: {
    user: string;
    ai: string;
  };
}

const LiveTranscript: React.FC<LiveTranscriptProps> = ({ transcript }) => {
  return (
    <div className="absolute bottom-full left-4 right-4 mb-4 bg-black/60 backdrop-blur-md p-3 rounded-lg shadow-2xl border border-cyan-400/20 pointer-events-none animate-fade-in-up">
      <div className="text-sm text-gray-400">
        <span className="font-semibold text-cyan-300">Вы:</span> {transcript.user || '...'}
      </div>
      <div className="h-px bg-cyan-400/20 my-2"></div>
      <div className="text-sm text-gray-300">
        <span className="font-semibold text-cyan-300">Ассистент:</span> {transcript.ai || '...'}
      </div>
    </div>
  );
};

export default LiveTranscript;
