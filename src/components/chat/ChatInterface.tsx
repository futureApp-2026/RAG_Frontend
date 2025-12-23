import React, { useState, useRef, useEffect } from 'react';
import { ChatMessage, ChatSession } from '../../types';
import { MessageBubble } from './MessageBubble';
import { ChatInput } from './ChatInput';
import { Bot } from 'lucide-react';
import doctor from '../../assets/image/doctor.svg';
interface ChatInterfaceProps {
  chatSession: ChatSession;
  patientId: string;
  language: 'de' | 'en';
  onSendMessage: (content: string, type: 'text' | 'image' | 'audio', file?: File) => void;
}

export const ChatInterface: React.FC<ChatInterfaceProps> = ({
  chatSession,
  patientId,
  language,
  onSendMessage,
}) => {
  const [messages, setMessages] = useState<ChatMessage[]>(chatSession.messages);
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  useEffect(() => {
    setMessages(chatSession.messages);
  }, [chatSession.id, chatSession.messages]);

  const handleSendMessage = async (
    content: string, 
    type: 'text' | 'image' | 'audio' = 'text', 
    file?: File
  ) => {
    if (!content.trim() && !file) return;

    setIsLoading(true);
    
    // Call the parent handler
    await onSendMessage(content, type, file);
    
    setIsLoading(false);
  };

  const handlePlayAudio = async (text: string) => {
    // Mock TTS - in real app, this would call the API
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = language === 'de' ? 'de-DE' : 'en-US';
    speechSynthesis.speak(utterance);
  };

  return (
    <div className="flex flex-col h-full bg-gradient-to-br from-blue-50/30 via-purple-50/20 to-orange-50/30 backdrop-blur-xl"> {/* Glassmorphism background */}
      {/* Glassmorphism Chat Header */}
      <div className="bg-white/70 backdrop-blur-2xl border-b border-white/30 px-6 py-4 shadow-sm">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 bg-gradient-to-br from-orange-50/90 to-orange-100/90 rounded-[10px] flex items-center justify-center shadow-lg backdrop-blur-sm">
           <img src={doctor} alt="Medical Assistant Logo" className="w-10 h-10 text-white" />
          </div>
          <div className="flex-1">
            <h2 className="font-bold text-gray-900 text-xl">
              {language === 'de' ? 'Medizinischer Assistent' : 'Medical Assistant'}
            </h2>
            <p className="text-gray-600 text-sm">
              {language === 'de' 
                ? 'Online • KI-gestützt' 
                : 'Online • AI-powered'
              }
            </p>
          </div>
          <div className="flex items-center space-x-2">
            <div className="w-3 h-3 bg-green-500 rounded-full shadow-sm"></div>
            <div className="w-3 h-3 bg-orange-500 rounded-full shadow-sm"></div>
            <div className="w-3 h-3 bg-red-500 rounded-full shadow-sm"></div>
          </div>
        </div>
      </div>

      {/* Messages Area with Glassmorphism */}
      <div className="flex-1 overflow-y-auto px-4 py-6 bg-transparent">
        {messages.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full text-center px-6">
            {/* Glassmorphism Welcome Card */}
            <div className="bg-white/60 backdrop-blur-2xl rounded-[10px] p-8 shadow-2xl border border-white/40 max-w-md">
              <div className="w-24 h-24 bg-gradient-to-br from-orange-500/90 to-orange-600/90 rounded-[10px] flex items-center justify-center mb-6 shadow-lg mx-auto backdrop-blur-sm">
                <Bot className="w-10 h-10 text-white" />
              </div>
              <h3 className="text-3xl font-bold text-gray-900 mb-4">
                {language === 'de' ? 'Willkommen!' : 'Welcome!'}
              </h3>
              <p className="text-gray-700 text-lg leading-relaxed mb-6">
                {language === 'de'
                  ? 'Ich bin Ihr persönlicher medizinischer Assistent. Beschreiben Sie Ihre Symptome, teilen Sie Bilder mit oder senden Sie Sprachnachrichten.'
                  : 'I am your personal medical assistant. Describe your symptoms, share images, or send voice messages.'
                }
              </p>
              <div className="flex items-center justify-center space-x-2 text-gray-600">
                <div className="w-3 h-3 bg-orange-500 rounded-full animate-pulse shadow-sm"></div>
                <span className="text-sm font-medium">
                  {language === 'de' ? 'Bereit für Ihre Fragen' : 'Ready for your questions'}
                </span>
              </div>
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            {messages.map((message) => (
              <MessageBubble
                key={message.id}
                message={message}
                onPlayAudio={handlePlayAudio}
                language={language}
              />
            ))}
          </div>
        )}
        {isLoading && (
          <div className="flex gap-4 mb-6 fade-in">
            <div className="w-12 h-12 bg-gradient-to-br from-orange-500/90 to-orange-600/90 rounded-[10px] flex items-center justify-center flex-shrink-0 shadow-lg backdrop-blur-sm">
              <Bot className="w-6 h-6 text-white" />
            </div>
            <div className="bg-white/70 backdrop-blur-2xl rounded-[10px] rounded-tl-md px-6 py-4 shadow-lg border border-white/40">
              <div className="flex gap-2">
                <div className="w-3 h-3 bg-orange-500 rounded-full animate-bounce shadow-sm"></div>
                <div className="w-3 h-3 bg-orange-500 rounded-full animate-bounce shadow-sm" style={{ animationDelay: '0.1s' }}></div>
                <div className="w-3 h-3 bg-orange-500 rounded-full animate-bounce shadow-sm" style={{ animationDelay: '0.2s' }}></div>
              </div>
            </div>
          </div>
        )}
        <div ref={messagesEndRef} className="h-6" />
      </div>

      {/* Glassmorphism Chat Input */}
      <div className="bg-white/60 backdrop-blur-2xl border-t border-white/30 p-6 shadow-lg">
        <ChatInput
          onSendMessage={handleSendMessage}
          disabled={isLoading}
          language={language}
        />
      </div>
    </div>
  );
};