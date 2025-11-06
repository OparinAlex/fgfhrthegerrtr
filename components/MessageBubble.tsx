import React from 'react';
import { Message, MessageType } from '../types';

interface MessageBubbleProps {
  message: Message;
}

const AiAvatar: React.FC = () => (
  <div className="w-8 h-8 rounded-full bg-cyan-400 flex items-center justify-center text-black font-bold text-sm flex-shrink-0">
    N
  </div>
);

const MessageBubble: React.FC<MessageBubbleProps> = ({ message }) => {
  const isUser = message.type === MessageType.USER;

  if (isUser) {
    return (
      <div className="flex justify-end animate-fade-in">
        <div className="max-w-xs md:max-w-md lg:max-w-xl px-4 py-3 rounded-2xl shadow-md bg-cyan-600/80 text-white">
          <p className="whitespace-pre-wrap">{message.text}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex justify-start items-start gap-3 animate-fade-in">
      <AiAvatar />
      <div className="max-w-xs md:max-w-md lg:max-w-xl px-4 py-3 rounded-2xl shadow-md bg-[#2c3e50]/60 text-gray-200">
        <p className="whitespace-pre-wrap">{message.text}</p>
      </div>
    </div>
  );
};

export default MessageBubble;