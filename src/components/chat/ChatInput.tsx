import React, { useState, useRef } from 'react';
import { Send, Image, Mic, Plus } from 'lucide-react';

interface ChatInputProps {
  onSendMessage: (message: string, type: 'text' | 'image' | 'audio', file?: File) => void;
  disabled?: boolean;
  language: 'de' | 'en';
}

export const ChatInput: React.FC<ChatInputProps> = ({
  onSendMessage,
  disabled,
  language,
}) => {
  const [message, setMessage] = useState('');
  const [isRecording, setIsRecording] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (message.trim() && !disabled) {
      onSendMessage(message.trim(), 'text');
      setMessage('');
    }
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      onSendMessage(
        language === 'de' ? 'Ich habe ein Bild hochgeladen' : 'I uploaded an image',
        'image',
        file
      );
    }
  };

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mediaRecorder = new MediaRecorder(stream);
      mediaRecorderRef.current = mediaRecorder;
      audioChunksRef.current = [];

      mediaRecorder.ondataavailable = (event) => {
        audioChunksRef.current.push(event.data);
      };

      mediaRecorder.onstop = () => {
        const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/wav' });
        const audioFile = new File([audioBlob], 'recording.wav', { type: 'audio/wav' });
        
        onSendMessage(
          language === 'de' ? 'Sprachnachricht' : 'Voice message',
          'audio',
          audioFile
        );

        stream.getTracks().forEach(track => track.stop());
      };

      mediaRecorder.start();
      setIsRecording(true);
    } catch (error) {
      console.error('Error starting recording:', error);
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
    }
  };

  return (
    <div className="flex gap-4 items-end">
      {/* Glassmorphism Attachment Button */}
      <button
        type="button"
        onClick={() => fileInputRef.current?.click()}
        disabled={disabled}
        className="flex-shrink-0 w-14 h-14 bg-white/50 backdrop-blur-2xl border border-white/40 rounded-[10px] flex items-center justify-center transition-all duration-200 hover:bg-white/70 hover:scale-105 disabled:opacity-50 shadow-lg"
      >
        <Plus className="w-6 h-6 text-gray-700" />
      </button>

      <input
        type="file"
        ref={fileInputRef}
        onChange={handleImageUpload}
        accept="image/*"
        className="hidden"
      />

      {/* Glassmorphism Message Input */}
      <form onSubmit={handleSubmit} className="flex-1 flex gap-4">
        <div className="flex-1 relative">
          <input
            type="text"
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder={
              language === 'de' 
                ? 'Nachricht...' 
                : 'Message...'
            }
            className="w-full px-6 py-4 bg-white/70 backdrop-blur-2xl border border-white/40 rounded-[10px] focus:outline-none focus:ring-2 focus:ring-orange-500/50 focus:border-orange-500 text-gray-900 placeholder-gray-600 text-lg shadow-lg"
            disabled={disabled}
          />
        </div>

        {/* Glassmorphism Action Buttons */}
        <div className="flex gap-3">
          {message.trim() ? (
            <button
              type="submit"
              disabled={!message.trim() || disabled}
              className="w-14 h-14 bg-gradient-to-br from-orange-500/90 to-orange-600/90 text-white rounded-[10px] flex items-center justify-center shadow-lg hover:shadow-xl transition-all duration-200 hover:scale-105 disabled:opacity-50 disabled:scale-100 backdrop-blur-sm"
            >
              <Send className="w-6 h-6 " />
            </button>
          ) : (
            <button
              type="button"
              onClick={isRecording ? stopRecording : startRecording}
              disabled={disabled}
              className={`w-14 h-14 rounded-[10px] flex items-center justify-center shadow-lg backdrop-blur-sm transition-all duration-200 hover:scale-105 ${
                isRecording 
                  ? 'bg-red-500/90 text-white recording-pulse' 
                  : 'bg-white/50 border border-white/40 hover:bg-white/70 text-gray-700'
              }`}
            >
              <Mic className="w-6 h-6" />
            </button>
          )}
        </div>
      </form>
    </div>
  );
};