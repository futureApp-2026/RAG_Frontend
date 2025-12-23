import React from 'react';
import { ChatSession } from '../../types';
import { format } from 'date-fns';
import { de, enUS } from 'date-fns/locale';
import { MessageCircle, Calendar, Clock } from 'lucide-react';

interface ChatHistoryProps {
  chatSessions: ChatSession[];
  onSelectChat: (chat: ChatSession) => void;
  currentChatId?: string;
  language: 'de' | 'en';
}

export const ChatHistory: React.FC<ChatHistoryProps> = ({
  chatSessions,
  onSelectChat,
  currentChatId,
  language,
}) => {
  const dateLocale = language === 'de' ? de : enUS;

  const translations = {
    de: {
      title: 'Chat-Verlauf',
      noChats: 'Noch keine Gespräche geführt',
      newChat: 'Starten Sie ein neue Gespräch',
      messages: 'Nachrichten',
      lastMessage: 'Letzte Nachricht',
    },
    en: {
      title: 'Chat History',
      noChats: 'No conversations yet',
      newChat: 'Start a new conversation',
      messages: 'messages',
      lastMessage: 'Last message',
    },
  };

  const t = translations[language];

  if (chatSessions.length === 0) {
    return (
      <div className="min-h-full bg-gray-300 flex flex-col items-center justify-center text-center p-6">
        <div className="w-24 h-24 bg-gradient-to-br from-orange-500 to-orange-600 rounded-[10px] flex items-center justify-center mb-6 shadow-lg">
          <MessageCircle className="w-10 h-10 text-white" />
        </div>
        <h3 className="text-2xl font-bold text-gray-900 mb-3">{t.noChats}</h3>
        <p className="text-gray-600 text-lg">{t.newChat}</p>
      </div>
    );
  }

  return (
    <div className="min-h-full bg-gray-300 p-6">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="bg-white/80 backdrop-blur-md rounded-[10px] p-8 mb-6 shadow-sm border border-gray-200/60">
          <h2 className="text-3xl font-bold text-gray-900 mb-2">{t.title}</h2>
          <p className="text-gray-500 text-lg">
            {chatSessions.length} {language === 'de' ? 'Gespräche' : 'conversations'}
          </p>
        </div>

        {/* Chat List */}
        <div className="space-y-4">
          {chatSessions.map((chat) => (
            <button
              key={chat.id}
              onClick={() => onSelectChat(chat)}
              className={`w-full text-left p-6 rounded-[10px] border-2 transition-all duration-200 backdrop-blur-md ${
                currentChatId === chat.id
                  ? 'border-orange-500 bg-gradient-to-br from-orange-50 to-orange-100/50 shadow-sm'
                  : 'border-white/60 bg-white/80 hover:border-orange-300/60 hover:shadow-sm'
              }`}
            >
              <div className="flex items-center justify-between mb-3">
                <h3 className="font-bold text-gray-900 text-lg truncate">{chat.title}</h3>
                <div className="flex items-center text-sm text-gray-500 bg-gray-100/80 rounded-[10px] px-3 py-1.5">
                  <Calendar className="w-4 h-4 mr-1.5" />
                  {format(new Date(chat.createdAt), 'dd.MM.yyyy', { locale: dateLocale })}
                </div>
              </div>
              
              <div className="flex items-center justify-between text-sm text-gray-600 mb-3">
                <div className="flex items-center space-x-4">
                  <span className="flex items-center bg-orange-100 text-orange-700 rounded-[10px] px-3 py-1.5 font-medium">
                    <MessageCircle className="w-4 h-4 mr-1.5" />
                    {chat.messages.length} {t.messages}
                  </span>
                  {chat.messages.length > 0 && (
                    <span className="flex items-center">
                      <Clock className="w-4 h-4 mr-1.5" />
                      {format(new Date(chat.updatedAt), 'HH:mm', { locale: dateLocale })}
                    </span>
                  )}
                </div>
              </div>
              
              {chat.messages.length > 0 && (
                <p className="text-gray-700 text-sm leading-relaxed line-clamp-2 bg-gray-50/80 rounded-[10px] p-4">
                  {chat.messages[chat.messages.length - 1].content}
                </p>
              )}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};