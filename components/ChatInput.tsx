import React, { useState, useRef } from 'react';
import { SendIcon, MicOnIcon, MicOffIcon, PaperclipIcon } from './icons';

interface ChatInputProps {
  onSend: (text: string) => void;
  isLoading: boolean;
  isListening: boolean;
  onToggleVoice: () => void;
}

const ChatInput: React.FC<ChatInputProps> = ({ onSend, isLoading, isListening, onToggleVoice }) => {
  const [text, setText] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (text.trim()) {
      onSend(text);
      setText('');
    }
  };

  const handleAttachClick = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      console.log('File selected:', file);
      // Placeholder for file handling logic.
      alert(`Выбран файл: ${file.name}`);
    }
     // Reset the input value to allow selecting the same file again
    if(e.target) {
      e.target.value = '';
    }
  };


  return (
    <div className="p-4 bg-transparent mt-auto shrink-0">
        <div className="flex justify-center mb-4">
            <button
                type="button"
                onClick={onToggleVoice}
                disabled={isLoading}
                className={`w-16 h-16 rounded-full flex items-center justify-center transition-all duration-300 transform active:scale-90
                    ${isListening 
                        ? 'bg-red-500 text-white shadow-[0_0_15px_2px_rgba(239,68,68,0.7)]' 
                        : 'bg-cyan-400 text-[#0d1a26] shadow-[0_0_15px_2px_rgba(34,211,238,0.5)] animate-pulse-glow'
                    } 
                    disabled:bg-gray-600 disabled:shadow-none disabled:animate-none`}
                aria-label={isListening ? "Stop listening" : "Start listening"}
                >
                {isListening ? <MicOffIcon /> : <MicOnIcon />}
            </button>
        </div>
        <form onSubmit={handleSubmit} className="flex items-center space-x-2 bg-[#102130] rounded-xl p-2 border border-cyan-400/20">
             <button 
                type="button" 
                className="p-2 text-gray-400 hover:text-cyan-300 transition-colors disabled:opacity-50 disabled:cursor-not-allowed" 
                aria-label="Attach file"
                onClick={handleAttachClick}
                disabled={isLoading || isListening}
              >
                <PaperclipIcon />
             </button>
             <input
                type="file"
                ref={fileInputRef}
                onChange={handleFileChange}
                className="hidden"
              />
            <input
            type="text"
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="Введите ваш вопрос..."
            disabled={isLoading || isListening}
            className="flex-1 bg-transparent text-white placeholder-gray-500 focus:outline-none"
            />
            <button
            type="submit"
            disabled={!text.trim() || isLoading || isListening}
            className="w-10 h-10 flex items-center justify-center rounded-lg bg-cyan-400 text-[#0d1a26] hover:bg-cyan-300 disabled:bg-gray-600 disabled:text-gray-400 disabled:cursor-not-allowed transition-colors"
            aria-label="Send message"
            >
            <SendIcon />
            </button>
        </form>
    </div>
  );
};

export default ChatInput;