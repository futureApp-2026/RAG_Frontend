import React from 'react';
import { User, Bot, Volume2, Image as ImageIcon } from 'lucide-react';
import { ChatMessage } from '../../types';
import { format } from 'date-fns';
import { de, enUS } from 'date-fns/locale';

interface MessageBubbleProps {
  message: ChatMessage;
  onPlayAudio?: (text: string) => void;
  language: 'de' | 'en';
}

export const MessageBubble: React.FC<MessageBubbleProps> = ({
  message,
  onPlayAudio,
  language,
}) => {
  const isUser = message.isUser;
  const dateLocale = language === 'de' ? de : enUS;

  return (
    <div className={`flex gap-4 mb-6 ${isUser ? 'flex-row-reverse' : 'flex-row'}`}>
      {/* Glassmorphism Avatar */}
      <div className={`flex-shrink-0 w-12 h-12 rounded-[10px] flex items-center justify-center shadow-lg backdrop-blur-sm ${
        isUser 
          ? 'bg-gradient-to-br from-orange-500/90 to-orange-600/90' 
          : 'bg-gradient-to-br from-gray-500/90 to-gray-600/90'
      }`}>
        {isUser ? (
          <User className="w-6 h-6 text-white" />
        ) : (
          <Bot className="w-6 h-6 text-white" />
        )}
      </div>

      {/* Glassmorphism Message Bubble */}
      <div className={`flex-1 ${isUser ? 'items-end' : 'items-start'} flex flex-col gap-2`}>
        <div className={`rounded-3xl px-6 py-4 max-w-[85%] shadow-lg backdrop-blur-2xl border ${
          isUser 
            ? 'bg-gradient-to-br from-orange-500/90 to-orange-600/90 text-white border-orange-400/30 rounded-br-lg' 
            : 'bg-white/70 text-gray-900 border-white/40 rounded-bl-lg'
        }`}>
          {message.type === 'image' && message.imageUrl && (
            <div className="mb-4">
              <img 
                src={message.imageUrl} 
                alt="Uploaded medical image"
                className="rounded-[10px] max-w-full h-auto max-h-60 object-cover shadow-lg border border-white/30"
              />
              <div className="flex items-center mt-3 text-sm text-white/80 bg-black/20 rounded-[10px] px-3 py-1.5 w-fit">
                <ImageIcon className="w-4 h-4 mr-2" />
                {language === 'de' ? 'Bild angehängt' : 'Image attached'}
              </div>
            </div>
          )}
          
          {message.type === 'audio' && message.audioUrl && (
            <div className="mb-4">
              <audio controls className="w-full max-w-xs rounded-[10px] shadow-lg">
                <source src={message.audioUrl} type="audio/wav" />
              </audio>
            </div>
          )}

          <p className="whitespace-pre-wrap leading-relaxed text-lg">{message.content}</p>
        </div>

        {/* Timestamp and Actions */}
        <div className="flex items-center gap-4 text-sm px-2">
          <span className={`font-medium px-3 py-1.5 rounded-[10px] backdrop-blur-sm ${
            isUser 
              ? 'text-orange-100 bg-orange-500' 
              : 'text-gray-600 bg-white/50'
          }`}>
            {format(new Date(message.timestamp), 'HH:mm', { locale: dateLocale })}
          </span>
          {!isUser && onPlayAudio && (
            <button
              onClick={() => onPlayAudio(message.content)}
              className="p-2 hover:bg-white/30 rounded-[10px] transition-all duration-200 hover:scale-110 backdrop-blur-sm"
              title={language === 'de' ? 'Vorlesen' : 'Read aloud'}
            >
              <Volume2 className="w-5 h-5 text-gray-600" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
};