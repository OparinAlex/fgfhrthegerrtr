import React, { useState, useEffect, useRef } from 'react';
import { v4 as uuidv4 } from 'uuid';
import { Chat } from '@google/genai';

import { Message, MessageType } from './types';
import { GREETING_MESSAGE } from './constants';
import { createChatSession, sendTextMessage } from './services/geminiService';
import { useLiveConversation } from './hooks/useLiveConversation';

import Background from './components/Background';
import Header from './components/Header';
import ChatWindow from './components/ChatWindow';
import ChatInput from './components/ChatInput';
import LiveTranscript from './components/LiveTranscript';

function App() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isInitializing, setIsInitializing] = useState(true);
  const [systemInstruction, setSystemInstruction] = useState<string | null>(null);
  const chatSessionRef = useRef<Chat | null>(null);

  useEffect(() => {
    fetch('/knowledge_base.md')
      .then(res => {
        if (!res.ok) {
          throw new Error('Network response was not ok while fetching knowledge base.');
        }
        return res.text();
      })
      .then(text => {
        setSystemInstruction(text);
      })
      .catch(error => {
        console.error("Failed to load knowledge base:", error);
        addMessage("Ошибка: не удалось загрузить базу знаний ассистента. Пожалуйста, обновите страницу.", MessageType.AI);
        setIsInitializing(false);
      });
  }, []);

  const addMessage = (text: string, type: MessageType) => {
    setMessages(prev => [...prev, { id: uuidv4(), text, type }]);
  };

  const handleLiveTurnComplete = (userText: string, aiText: string) => {
    if (userText) {
      addMessage(userText, MessageType.USER);
    }
    if (aiText) {
      addMessage(aiText, MessageType.AI);
    }
  };

  const { isListening, transcript, toggleConversation } = useLiveConversation(systemInstruction, handleLiveTurnComplete);
  
  useEffect(() => {
    if (systemInstruction) {
      chatSessionRef.current = createChatSession(systemInstruction);
      addMessage(GREETING_MESSAGE, MessageType.AI);
      setIsInitializing(false);
    }
  }, [systemInstruction]);

  const handleSendText = async (text: string) => {
    if (isLoading || !text.trim() || isListening || isInitializing) return;

    addMessage(text, MessageType.USER);
    setIsLoading(true);

    try {
      if (!chatSessionRef.current) {
        throw new Error("Chat session not initialized.");
      }
      const aiResponse = await sendTextMessage(chatSessionRef.current, text);
      addMessage(aiResponse, MessageType.AI);
    } catch (error) {
      console.error("Error sending message:", error);
      addMessage("Извините, произошла ошибка. Пожалуйста, попробуйте еще раз.", MessageType.AI);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="bg-[#0d1a26] text-white h-screen flex flex-col font-sans">
      <Background />
      <Header />
      <main className="flex-1 flex flex-col overflow-hidden relative">
        <ChatWindow messages={messages} isLoading={isLoading || isInitializing} />
        {isListening && <LiveTranscript transcript={transcript} />}
        <ChatInput 
          onSend={handleSendText} 
          isLoading={isLoading || isInitializing} 
          isListening={isListening}
          onToggleVoice={toggleConversation}
        />
      </main>
    </div>
  );
}

export default App;