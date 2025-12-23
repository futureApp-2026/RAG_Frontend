import React, { useState, useEffect } from 'react';
import { ChatHistory } from './chat/ChatHistory';
import { PatientProfile } from './patient/PatientProfile';
import { ChatInterface } from './chat/ChatInterface';
import { MessageCircle, Edit, HistoryIcon, User2Icon, Loader2 } from 'lucide-react';
import { Patient, ChatSession, Message } from '../types';

type View = 'chat' | 'history' | 'profile';

const PatientDashboard: React.FC = () => {
  const [currentView, setCurrentView] = useState<View>('chat');
  const [patient, setPatient] = useState<Patient | null>(null);
  const [chatSessions, setChatSessions] = useState<ChatSession[]>([]);
  const [currentChat, setCurrentChat] = useState<ChatSession | null>(null);
  const [language] = useState<'de' | 'en'>('de');
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Helper function to normalize message from backend
  const normalizeMessage = (backendMessage: any): Message => {
    return {
      id: backendMessage.id,
      chat_session_id: backendMessage.chat_session_id,
      patient_id: backendMessage.patient_id || backendMessage.user_id?.toString(),
      user_id: backendMessage.user_id?.toString(),
      type: backendMessage.type,
      content: backendMessage.content,
      is_user: backendMessage.is_user,
      isUser: backendMessage.is_user, // For frontend compatibility
      timestamp: backendMessage.timestamp || backendMessage.created_at,
      audio_url: backendMessage.audio_url,
      image_url: backendMessage.image_url,
      audioUrl: backendMessage.audio_url, // For frontend compatibility
      imageUrl: backendMessage.image_url, // For frontend compatibility
    };
  };

  // Helper function to normalize chat session from backend
  const normalizeChatSession = (backendSession: any): ChatSession => {
    return {
      id: backendSession.id,
      patient_id: backendSession.patient_id || backendSession.user_id?.toString(),
      patientId: backendSession.patient_id || backendSession.user_id?.toString(), // For compatibility
      title: backendSession.title,
      created_at: backendSession.created_at,
      updated_at: backendSession.updated_at,
      createdAt: backendSession.created_at, // For compatibility
      updatedAt: backendSession.updated_at, // For compatibility
      messages: backendSession.messages ? backendSession.messages.map(normalizeMessage) : []
    };
  };

  // Fetch patient data and chat sessions from backend
  useEffect(() => {
    const fetchData = async () => {
      try {
        setIsLoading(true);
        setError(null);
        
        const token = sessionStorage.getItem('token');
        const userId = sessionStorage.getItem('user_id');
        
        if (!token || !userId) {
          throw new Error('Authentication required. Please login again.');
        }

        // Fetch patient/user data
        const userResponse = await fetch(`http://localhost:8000/users/${userId}`, {
          method: 'GET',
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json',
          },
        });

        if (!userResponse.ok) {
          throw new Error(`Failed to fetch user data: ${userResponse.statusText}`);
        }

        const userData = await userResponse.json();
        
        // Transform backend user data to match Patient type
        const patientData: Patient = {
          id: userData.id.toString(),
          name: userData.name,
          email: userData.username,
          phone: '',
          dateOfBirth: '',
          createdAt: userData.createddate,
          language: language,
        };
        
        setPatient(patientData);

        // Fetch chat sessions for this user
        const chatResponse = await fetch(`http://localhost:8000/chat/sessions?user_id=${userId}`, {
          method: 'GET',
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json',
          },
        });

        if (chatResponse.ok) {
          const chatData = await chatResponse.json();
          
          // Transform backend chat data
          const sessions: ChatSession[] = chatData.map(normalizeChatSession);
          
          setChatSessions(sessions);
          
          // Set current chat to the most recent one
          if (sessions.length > 0) {
            setCurrentChat(sessions[0]);
          }
        } else {
          // If chat endpoint doesn't exist yet, use empty array
          setChatSessions([]);
        }

      } catch (err) {
        console.error('Error fetching data:', err);
        setError(err instanceof Error ? err.message : 'Failed to load data');
      } finally {
        setIsLoading(false);
      }
    };

    fetchData();
  }, [language]);

  const createNewChat = async () => {
    try {
      const token = sessionStorage.getItem('token');
      const userId = sessionStorage.getItem('user_id');
      
      if (!token || !userId || !patient) {
        throw new Error('Authentication required');
      }

      // Create new chat session in backend
      const response = await fetch('http://localhost:8000/chat/sessions', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          user_id: parseInt(userId),
          patient_id: patient.id, // Add patient_id
          title: language === 'de' ? 'Neue Unterhaltung' : 'New Conversation',
        }),
      });

      if (!response.ok) {
        throw new Error(`Failed to create chat: ${response.statusText}`);
      }

      const newSession = await response.json();
      
      const newChat = normalizeChatSession(newSession);
      
      setChatSessions(prev => [newChat, ...prev]);
      setCurrentChat(newChat);
      setCurrentView('chat');
      
    } catch (err) {
      console.error('Error creating new chat:', err);
      // Fallback to local creation if backend fails
      const fallbackChat: ChatSession = {
        id: Date.now().toString(),
        patient_id: patient?.id || '1',
        patientId: patient?.id || '1',
        title: language === 'de' ? 'Neue Unterhaltung' : 'New Conversation',
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        messages: []
      };
      
      setChatSessions(prev => [fallbackChat, ...prev]);
      setCurrentChat(fallbackChat);
      setCurrentView('chat');
    }
  };

  const handleSendMessage = async (content: string, type: 'text' | 'image' | 'audio' = 'text', file?: File) => {
    if (!currentChat || (!content.trim() && !file) || !patient) return;

    try {
      const token = sessionStorage.getItem('token');
      const userId = sessionStorage.getItem('user_id');
      
      if (!token || !userId) {
        throw new Error('Authentication required');
      }

      // Add user message locally first for immediate feedback
      const tempUserMessage: Message = {
        id: Date.now().toString(),
        type,
        content: content || (language === 'de' ? 'Mediennachricht' : 'Media message'),
        is_user: true,
        isUser: true,
        timestamp: new Date().toISOString(),
        patient_id: patient.id,
        patientId: patient.id,
        ...(file && type === 'image' && { 
          image_url: URL.createObjectURL(file),
          imageUrl: URL.createObjectURL(file)
        }),
        ...(file && type === 'audio' && { 
          audio_url: URL.createObjectURL(file),
          audioUrl: URL.createObjectURL(file)
        })
      };

      const updatedChat: ChatSession = {
        ...currentChat,
        messages: [...currentChat.messages, tempUserMessage],
        updated_at: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      };

      setCurrentChat(updatedChat);
      setChatSessions(prev => 
        prev.map(chat => chat.id === currentChat.id ? updatedChat : chat)
      );

      // Send message to backend
      const formData = new FormData();
      formData.append('content', content);
      formData.append('type', type);
      formData.append('is_user', 'true');
      formData.append('chat_session_id', currentChat.id);
      formData.append('user_id', userId);
      formData.append('patient_id', patient.id);
      
      if (file) {
        formData.append('file', file);
      }

      const response = await fetch('http://localhost:8000/chat/messages', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
        },
        body: formData,
      });

      if (!response.ok) {
        throw new Error(`Failed to send message: ${response.statusText}`);
      }

      const savedMessage = await response.json();

      // Update local message with backend ID
      const finalUserMessage: Message = {
        ...tempUserMessage,
        id: savedMessage.id,
      };

      const finalChat: ChatSession = {
        ...updatedChat,
        messages: updatedChat.messages.map(msg => 
          msg.id === tempUserMessage.id ? finalUserMessage : msg
        ),
        updated_at: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      };

      setCurrentChat(finalChat);
      setChatSessions(prev => 
        prev.map(chat => chat.id === currentChat.id ? finalChat : chat)
      );

      // Get AI response from backend
      const aiResponse = await fetch('http://localhost:8000/chat/respond', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          message_id: savedMessage.id,
          chat_session_id: currentChat.id,
          patient_id: patient.id,
        }),
      });

      if (aiResponse.ok) {
        const aiData = await aiResponse.json();
        
        const aiMessage: Message = {
          id: aiData.id,
          type: aiData.type || 'text',
          content: aiData.content,
          is_user: false,
          isUser: false,
          timestamp: new Date().toISOString(),
          patient_id: patient.id,
          patientId: patient.id,
        };

        const chatWithAiResponse: ChatSession = {
          ...finalChat,
          messages: [...finalChat.messages, aiMessage],
          updated_at: new Date().toISOString(),
          updatedAt: new Date().toISOString()
        };

        setCurrentChat(chatWithAiResponse);
        setChatSessions(prev => 
          prev.map(chat => chat.id === currentChat.id ? chatWithAiResponse : chat)
        );
      }

    } catch (err) {
      console.error('Error sending message:', err);
      
      // Fallback to simulated AI response
      setTimeout(() => {
        const aiMessage: Message = {
          id: (Date.now() + 1).toString(),
          type: 'text',
          content: language === 'de' 
            ? 'Vielen Dank für Ihre Nachricht. Leider konnte ich keine Verbindung zum Server herstellen. Dies ist eine lokale Demo-Antwort.'
            : 'Thank you for your message. Unfortunately, I could not connect to the server. This is a local demo response.',
          is_user: false,
          isUser: false,
          timestamp: new Date().toISOString(),
          patient_id: patient.id,
          patientId: patient.id,
        };

        const finalChat: ChatSession = {
          ...currentChat!,
          messages: [...currentChat!.messages, aiMessage],
          updated_at: new Date().toISOString(),
          updatedAt: new Date().toISOString()
        };

        setCurrentChat(finalChat);
        setChatSessions(prev => 
          prev.map(chat => chat.id === currentChat!.id ? finalChat : chat)
        );
      }, 1500);
    }
  };

  const handleUpdatePatient = (updatedPatient: Patient) => {
    setPatient(updatedPatient);
  };

  const translations = {
    de: {
      chat: 'Chat',
      history: 'Verlauf',
      profile: 'Profil',
      newChat: 'Neuer Chat',
      medicalAssistant: 'Medizinischer Assistent',
      loading: 'Lädt...',
      error: 'Fehler beim Laden',
      retry: 'Erneut versuchen',
      noChats: 'Keine Chat-Verläufe vorhanden',
      startChat: 'Starte einen neuen Chat!',
    },
    en: {
      chat: 'Chat',
      history: 'History',
      profile: 'Profile',
      newChat: 'New Chat',
      medicalAssistant: 'Medical Assistant',
      loading: 'Loading...',
      error: 'Error loading',
      retry: 'Try again',
      noChats: 'No chat history available',
      startChat: 'Start a new chat!',
    },
  };

  const t = translations[language];

  // Loading state
  if (isLoading) {
    return (
      <div className="flex-1 flex items-center justify-center bg-gray-300">
        <div className="text-center">
          <Loader2 className="w-12 h-12 text-orange-500 animate-spin mx-auto mb-4" />
          <p className="text-gray-700 text-lg">{t.loading}</p>
        </div>
      </div>
    );
  }

  // Error state
  if (error) {
    return (
      <div className="flex-1 flex items-center justify-center bg-gray-300">
        <div className="text-center">
          <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <span className="text-red-500 text-2xl">!</span>
          </div>
          <p className="text-red-600 text-lg mb-2">{t.error}</p>
          <p className="text-gray-600 mb-4">{error}</p>
          <button
            onClick={() => window.location.reload()}
            className="bg-orange-500 text-white px-6 py-3 rounded-[10px] hover:bg-orange-600 transition-colors"
          >
            {t.retry}
          </button>
        </div>
      </div>
    );
  }

  // No patient data
  if (!patient) {
    return (
      <div className="flex-1 flex items-center justify-center bg-gray-300">
        <div className="text-center">
          <p className="text-gray-700 text-lg">No patient data available</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 flex">
      {/* iOS-style Sidebar */}
      <div className="w-80 bg-white/80 backdrop-blur-md border-r border-gray-200/60 p-6">
        <button
          onClick={createNewChat}
          disabled={isLoading}
          className="w-full bg-gradient-to-br from-orange-500 to-orange-600 text-white rounded-[10px] py-4 px-4 font-semibold hover:from-orange-600 hover:to-orange-700 transition-all duration-200 shadow-sm hover:shadow-md mb-8 flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {isLoading ? (
            <Loader2 className="w-5 h-5 animate-spin" />
          ) : (
            <Edit className="w-5 h-5" />
          )}
          {t.newChat}
        </button>

        <nav className="space-y-3">
          <button
            onClick={() => setCurrentView('chat')}
            className={`w-full text-left px-5 py-4 rounded-[10px] font-semibold transition-all duration-200 flex items-center gap-3 ${
              currentView === 'chat'
                ? 'bg-gradient-to-br from-orange-500 to-orange-600 text-white shadow-sm'
                : 'text-gray-700 hover:bg-white/60 hover:shadow-sm'
            }`}
          >
            <div className={`w-10 h-10 rounded-[10px] flex items-center justify-center ${
              currentView === 'chat' ? 'bg-white/20' : 'bg-gray-100'
            }`}>
              <MessageCircle className="w-6 h-6" />
            </div>
            {t.chat}
          </button>
          
          <button
            onClick={() => setCurrentView('history')}
            className={`w-full text-left px-5 py-4 rounded-[10px] font-semibold transition-all duration-200 flex items-center gap-3 ${
              currentView === 'history'
                ? 'bg-gradient-to-br from-orange-500 to-orange-600 text-white shadow-sm'
                : 'text-gray-700 hover:bg-white/60 hover:shadow-sm'
            }`}
          >
            <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${
              currentView === 'history' ? 'bg-white/20' : 'bg-gray-100'
            }`}>
              <HistoryIcon className="w-6 h-6" />
            </div>
            {t.history}
          </button>
          
          <button
            onClick={() => setCurrentView('profile')}
            className={`w-full text-left px-5 py-4 rounded-[10px] font-semibold transition-all duration-200 flex items-center gap-3 ${
              currentView === 'profile'
                ? 'bg-gradient-to-br from-orange-500 to-orange-600 text-white shadow-sm'
                : 'text-gray-700 hover:bg-white/60 hover:shadow-sm'
            }`}
          >
            <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${
              currentView === 'profile' ? 'bg-white/20' : 'bg-gray-100'
            }`}>
              <User2Icon className="w-6 h-6" />
            </div>
            {t.profile}
          </button>
        </nav>

        {/* Patient info */}
        <div className="mt-8 p-4 bg-gradient-to-br from-gray-50 to-gray-100 rounded-[10px] border border-gray-200/60">
          <p className="text-sm font-semibold text-gray-500 mb-1">{language === 'de' ? 'Patient' : 'Patient'}</p>
          <p className="text-lg font-medium text-gray-900 truncate">{patient.name}</p>
          <p className="text-sm text-gray-500 truncate">{patient.email}</p>
        </div>

        {/* Status Bar */}
        <div className="mt-8 pt-6 border-t border-gray-200/60">
          <div className="flex items-center justify-between text-sm text-gray-500">
            <div className="flex items-center space-x-2">
              <div className="w-2 h-2 bg-green-500 rounded-full"></div>
              <span>{language === 'de' ? 'Online' : 'Online'}</span>
            </div>
            <span>v1.0.0</span>
          </div>
        </div>
      </div>

      {/* Content Area */}
      <div className="flex-1">
        {currentView === 'chat' && (
          <div className="h-full flex flex-col">
            {currentChat ? (
              <div className="flex-1">
                <ChatInterface
                  chatSession={currentChat}
                  patientId={patient.id}
                  language={language}
                  onSendMessage={handleSendMessage}
                />
              </div>
            ) : (
              <div className="flex-1 flex flex-col items-center justify-center bg-gray-300">
                <div className="text-center">
                  <MessageCircle className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                  <h3 className="text-xl font-semibold text-gray-700 mb-2">
                    {t.noChats}
                  </h3>
                  <p className="text-gray-500 mb-6">
                    {t.startChat}
                  </p>
                  <button
                    onClick={createNewChat}
                    className="bg-gradient-to-br from-orange-500 to-orange-600 text-white rounded-[10px] py-3 px-6 font-semibold hover:from-orange-600 hover:to-orange-700 transition-all duration-200 shadow-sm hover:shadow-md flex items-center gap-2 mx-auto"
                  >
                    <Edit className="w-5 h-5" />
                    {t.newChat}
                  </button>
                </div>
              </div>
            )}
          </div>
        )}
        
        {currentView === 'history' && (
          <ChatHistory
            chatSessions={chatSessions}
            onSelectChat={(chat) => {
              setCurrentChat(chat);
              setCurrentView('chat');
            }}
            currentChatId={currentChat?.id}
            language={language}
          />
        )}
        
        {currentView === 'profile' && (
          <PatientProfile
            patient={patient}
            onUpdatePatient={handleUpdatePatient}
            language={language}
          />
        )}
      </div>
    </div>
  );
};

export default PatientDashboard;

// import React, { useState, useEffect } from 'react';
// import { ChatHistory } from './chat/ChatHistory';
// import { PatientProfile } from './patient/PatientProfile';
// import { ChatInterface } from './chat/ChatInterface';
// import { MessageCircle, Edit, HistoryIcon, User2Icon, Loader2 } from 'lucide-react';
// import { Patient, ChatSession, Message } from '../types';

// type View = 'chat' | 'history' | 'profile';

// const PatientDashboard: React.FC = () => {
//   const [currentView, setCurrentView] = useState<View>('chat');
//   const [patient, setPatient] = useState<Patient | null>(null);
//   const [chatSessions, setChatSessions] = useState<ChatSession[]>([]);
//   const [currentChat, setCurrentChat] = useState<ChatSession | null>(null);
//   const [language, setLanguage] = useState<'de' | 'en'>('de');
//   const [isLoading, setIsLoading] = useState(true);
//   const [error, setError] = useState<string | null>(null);

//   // Fetch patient data and chat sessions from backend
//   useEffect(() => {
//     const fetchData = async () => {
//       try {
//         setIsLoading(true);
//         setError(null);
        
//         const token = sessionStorage.getItem('token');
//         const userId = sessionStorage.getItem('user_id');
        
//         if (!token || !userId) {
//           throw new Error('Authentication required. Please login again.');
//         }

//         // Fetch patient/user data
//         const userResponse = await fetch(`http://localhost:8000/api/users/${userId}`, {
//           method: 'GET',
//           headers: {
//             'Authorization': `Bearer ${token}`,
//             'Content-Type': 'application/json',
//           },
//         });

//         if (!userResponse.ok) {
//           throw new Error(`Failed to fetch user data: ${userResponse.statusText}`);
//         }

//         const userData = await userResponse.json();
        
//         // Transform backend user data to match Patient type
//         const patientData: Patient = {
//           id: userData.id.toString(),
//           name: userData.name,
//           email: userData.username, // Using username as email
//           phone: '', // Phone not in backend schema
//           dateOfBirth: '', // Date of birth not in backend schema
//           createdAt: userData.createddate,
//           language: language, // Default to component language
//         };
        
//         setPatient(patientData);

//         // Fetch chat sessions for this user
//         // Note: You'll need to implement a chat sessions endpoint in your backend
//         const chatResponse = await fetch(`http://localhost:8000/api/chat/sessions?user_id=${userId}`, {
//           method: 'GET',
//           headers: {
//             'Authorization': `Bearer ${token}`,
//             'Content-Type': 'application/json',
//           },
//         });

//         if (chatResponse.ok) {
//           const chatData = await chatResponse.json();
          
//           // Transform backend chat data to match ChatSession type
//           const sessions: ChatSession[] = chatData.map((session: any) => ({
//             id: session.id.toString(),
//             patientId: session.user_id.toString(),
//             title: session.title || 'Unnamed Chat',
//             createdAt: session.created_at,
//             updatedAt: session.updated_at,
//             messages: session.messages || []
//           }));
          
//           setChatSessions(sessions);
          
//           // Set current chat to the most recent one
//           if (sessions.length > 0) {
//             setCurrentChat(sessions[0]);
//           }
//         } else {
//           // If chat endpoint doesn't exist yet, use empty array
//           setChatSessions([]);
//         }

//       } catch (err) {
//         console.error('Error fetching data:', err);
//         setError(err instanceof Error ? err.message : 'Failed to load data');
//       } finally {
//         setIsLoading(false);
//       }
//     };

//     fetchData();
//   }, [language]);

//   const createNewChat = async () => {
//     try {
//       const token = sessionStorage.getItem('token');
//       const userId = sessionStorage.getItem('user_id');
      
//       if (!token || !userId || !patient) {
//         throw new Error('Authentication required');
//       }

//       // Create new chat session in backend
//       const response = await fetch('http://localhost:8000/api/chat/sessions', {
//         method: 'POST',
//         headers: {
//           'Authorization': `Bearer ${token}`,
//           'Content-Type': 'application/json',
//         },
//         body: JSON.stringify({
//           user_id: parseInt(userId),
//           title: language === 'de' ? 'Neue Unterhaltung' : 'New Conversation',
//         }),
//       });

//       if (!response.ok) {
//         throw new Error(`Failed to create chat: ${response.statusText}`);
//       }

//       const newSession = await response.json();
      
//       const newChat: ChatSession = {
//         id: newSession.id.toString(),
//         patientId: newSession.user_id.toString(),
//         title: newSession.title,
//         createdAt: newSession.created_at,
//         updatedAt: newSession.updated_at,
//         messages: []
//       };
      
//       setChatSessions(prev => [newChat, ...prev]);
//       setCurrentChat(newChat);
//       setCurrentView('chat');
      
//     } catch (err) {
//       console.error('Error creating new chat:', err);
//       // Fallback to local creation if backend fails
//       const fallbackChat: ChatSession = {
//         id: Date.now().toString(),
//         patientId: patient?.id || '1',
//         title: language === 'de' ? 'Neue Unterhaltung' : 'New Conversation',
//         createdAt: new Date().toISOString(),
//         updatedAt: new Date().toISOString(),
//         messages: []
//       };
      
//       setChatSessions(prev => [fallbackChat, ...prev]);
//       setCurrentChat(fallbackChat);
//       setCurrentView('chat');
//     }
//   };

//   const handleSendMessage = async (content: string, type: 'text' | 'image' | 'audio' = 'text', file?: File) => {
//     if (!currentChat || !content.trim() && !file || !patient) return;

//     try {
//       const token = sessionStorage.getItem('token');
//       const userId = sessionStorage.getItem('user_id');
      
//       if (!token || !userId) {
//         throw new Error('Authentication required');
//       }

//       // Prepare message for backend
//       const userMessage = {
//         content: content || (language === 'de' ? 'Mediennachricht' : 'Media message'),
//         type,
//         is_user: true,
//         chat_session_id: parseInt(currentChat.id),
//         user_id: parseInt(userId)
//       };

//       // Add user message locally first for immediate feedback
//       const tempUserMessage: Message = {
//         id: Date.now().toString(),
//         type,
//         content: content || (language === 'de' ? 'Mediennachricht' : 'Media message'),
//         isUser: true,
//         timestamp: new Date().toISOString(),
//         ...(file && type === 'image' && { imageUrl: URL.createObjectURL(file) }),
//         ...(file && type === 'audio' && { audioUrl: URL.createObjectURL(file) })
//       };

//       const updatedChat = {
//         ...currentChat,
//         messages: [...currentChat.messages, tempUserMessage],
//         updatedAt: new Date().toISOString()
//       };

//       setCurrentChat(updatedChat);
//       setChatSessions(prev => 
//         prev.map(chat => chat.id === currentChat.id ? updatedChat : chat)
//       );

//       // Send message to backend
//       const formData = new FormData();
//       formData.append('content', content);
//       formData.append('type', type);
//       formData.append('is_user', 'true');
//       formData.append('chat_session_id', currentChat.id);
//       formData.append('user_id', userId);
      
//       if (file) {
//         formData.append('file', file);
//       }

//       const response = await fetch('http://localhost:8000/api/chat/messages', {
//         method: 'POST',
//         headers: {
//           'Authorization': `Bearer ${token}`,
//         },
//         body: formData,
//       });

//       if (!response.ok) {
//         throw new Error(`Failed to send message: ${response.statusText}`);
//       }

//       const savedMessage = await response.json();

//       // Update local message with backend ID
//       const finalUserMessage: Message = {
//         ...tempUserMessage,
//         id: savedMessage.id.toString(),
//       };

//       const finalChat = {
//         ...updatedChat,
//         messages: updatedChat.messages.map(msg => 
//           msg === tempUserMessage ? finalUserMessage : msg
//         ),
//         updatedAt: new Date().toISOString()
//       };

//       setCurrentChat(finalChat);
//       setChatSessions(prev => 
//         prev.map(chat => chat.id === currentChat.id ? finalChat : chat)
//       );

//       // Get AI response from backend
//       const aiResponse = await fetch('http://localhost:8000/api/chat/respond', {
//         method: 'POST',
//         headers: {
//           'Authorization': `Bearer ${token}`,
//           'Content-Type': 'application/json',
//         },
//         body: JSON.stringify({
//           message_id: savedMessage.id,
//           chat_session_id: currentChat.id,
//         }),
//       });

//       if (aiResponse.ok) {
//         const aiData = await aiResponse.json();
        
//         const aiMessage: Message = {
//           id: aiData.id.toString(),
//           type: aiData.type || 'text',
//           content: aiData.content,
//           isUser: false,
//           timestamp: new Date().toISOString(),
//         };

//         const chatWithAiResponse = {
//           ...finalChat,
//           messages: [...finalChat.messages, aiMessage],
//           updatedAt: new Date().toISOString()
//         };

//         setCurrentChat(chatWithAiResponse);
//         setChatSessions(prev => 
//           prev.map(chat => chat.id === currentChat.id ? chatWithAiResponse : chat)
//         );
//       }

//     } catch (err) {
//       console.error('Error sending message:', err);
      
//       // Fallback to simulated AI response
//       setTimeout(() => {
//         const aiResponse: Message = {
//           id: (Date.now() + 1).toString(),
//           type: 'text',
//           content: language === 'de' 
//             ? 'Vielen Dank für Ihre Nachricht. Leider konnte ich keine Verbindung zum Server herstellen. Dies ist eine lokale Demo-Antwort.'
//             : 'Thank you for your message. Unfortunately, I could not connect to the server. This is a local demo response.',
//           isUser: false,
//           timestamp: new Date().toISOString()
//         };

//         const finalChat = {
//           ...currentChat!,
//           messages: [...currentChat!.messages, aiResponse],
//           updatedAt: new Date().toISOString()
//         };

//         setCurrentChat(finalChat);
//         setChatSessions(prev => 
//           prev.map(chat => chat.id === currentChat!.id ? finalChat : chat)
//         );
//       }, 1500);
//     }
//   };

//   const handleUpdatePatient = (updatedPatient: Patient) => {
//     setPatient(updatedPatient);
//   };

//   const translations = {
//     de: {
//       chat: 'Chat',
//       history: 'Verlauf',
//       profile: 'Profil',
//       newChat: 'Neuer Chat',
//       medicalAssistant: 'Medizinischer Assistent',
//       loading: 'Lädt...',
//       error: 'Fehler beim Laden',
//       retry: 'Erneut versuchen',
//       noChats: 'Keine Chat-Verläufe vorhanden',
//       startChat: 'Starte einen neuen Chat!',
//     },
//     en: {
//       chat: 'Chat',
//       history: 'History',
//       profile: 'Profile',
//       newChat: 'New Chat',
//       medicalAssistant: 'Medical Assistant',
//       loading: 'Loading...',
//       error: 'Error loading',
//       retry: 'Try again',
//       noChats: 'No chat history available',
//       startChat: 'Start a new chat!',
//     },
//   };

//   const t = translations[language];

//   // Loading state
//   if (isLoading) {
//     return (
//       <div className="flex-1 flex items-center justify-center bg-gray-300">
//         <div className="text-center">
//           <Loader2 className="w-12 h-12 text-orange-500 animate-spin mx-auto mb-4" />
//           <p className="text-gray-700 text-lg">{t.loading}</p>
//         </div>
//       </div>
//     );
//   }

//   // Error state
//   if (error) {
//     return (
//       <div className="flex-1 flex items-center justify-center bg-gray-300">
//         <div className="text-center">
//           <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
//             <span className="text-red-500 text-2xl">!</span>
//           </div>
//           <p className="text-red-600 text-lg mb-2">{t.error}</p>
//           <p className="text-gray-600 mb-4">{error}</p>
//           <button
//             onClick={() => window.location.reload()}
//             className="bg-orange-500 text-white px-6 py-3 rounded-[10px] hover:bg-orange-600 transition-colors"
//           >
//             {t.retry}
//           </button>
//         </div>
//       </div>
//     );
//   }

//   // No patient data
//   if (!patient) {
//     return (
//       <div className="flex-1 flex items-center justify-center bg-gray-300">
//         <div className="text-center">
//           <p className="text-gray-700 text-lg">No patient data available</p>
//         </div>
//       </div>
//     );
//   }

//   return (
//     <div className="flex-1 flex">
//       {/* iOS-style Sidebar */}
//       <div className="w-80 bg-white/80 backdrop-blur-md border-r border-gray-200/60 p-6">
//         <button
//           onClick={createNewChat}
//           disabled={isLoading}
//           className="w-full bg-gradient-to-br from-orange-500 to-orange-600 text-white rounded-[10px] py-4 px-4 font-semibold hover:from-orange-600 hover:to-orange-700 transition-all duration-200 shadow-sm hover:shadow-md mb-8 flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
//         >
//           {isLoading ? (
//             <Loader2 className="w-5 h-5 animate-spin" />
//           ) : (
//             <Edit className="w-5 h-5" />
//           )}
//           {t.newChat}
//         </button>

//         <nav className="space-y-3">
//           <button
//             onClick={() => setCurrentView('chat')}
//             className={`w-full text-left px-5 py-4 rounded-[10px] font-semibold transition-all duration-200 flex items-center gap-3 ${
//               currentView === 'chat'
//                 ? 'bg-gradient-to-br from-orange-500 to-orange-600 text-white shadow-sm'
//                 : 'text-gray-700 hover:bg-white/60 hover:shadow-sm'
//             }`}
//           >
//             <div className={`w-10 h-10 rounded-[10px] flex items-center justify-center ${
//               currentView === 'chat' ? 'bg-white/20' : 'bg-gray-100'
//             }`}>
//               <MessageCircle className="w-6 h-6" />
//             </div>
//             {t.chat}
//           </button>
          
//           <button
//             onClick={() => setCurrentView('history')}
//             className={`w-full text-left px-5 py-4 rounded-[10px] font-semibold transition-all duration-200 flex items-center gap-3 ${
//               currentView === 'history'
//                 ? 'bg-gradient-to-br from-orange-500 to-orange-600 text-white shadow-sm'
//                 : 'text-gray-700 hover:bg-white/60 hover:shadow-sm'
//             }`}
//           >
//             <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${
//               currentView === 'history' ? 'bg-white/20' : 'bg-gray-100'
//             }`}>
//               <HistoryIcon className="w-6 h-6" />
//             </div>
//             {t.history}
//           </button>
          
//           <button
//             onClick={() => setCurrentView('profile')}
//             className={`w-full text-left px-5 py-4 rounded-[10px] font-semibold transition-all duration-200 flex items-center gap-3 ${
//               currentView === 'profile'
//                 ? 'bg-gradient-to-br from-orange-500 to-orange-600 text-white shadow-sm'
//                 : 'text-gray-700 hover:bg-white/60 hover:shadow-sm'
//             }`}
//           >
//             <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${
//               currentView === 'profile' ? 'bg-white/20' : 'bg-gray-100'
//             }`}>
//               <User2Icon className="w-6 h-6" />
//             </div>
//             {t.profile}
//           </button>
//         </nav>

//         {/* Patient info */}
//         <div className="mt-8 p-4 bg-gradient-to-br from-gray-50 to-gray-100 rounded-[10px] border border-gray-200/60">
//           <p className="text-sm font-semibold text-gray-500 mb-1">{language === 'de' ? 'Patient' : 'Patient'}</p>
//           <p className="text-lg font-medium text-gray-900 truncate">{patient.name}</p>
//           <p className="text-sm text-gray-500 truncate">{patient.email}</p>
//         </div>

//         {/* Status Bar */}
//         <div className="mt-8 pt-6 border-t border-gray-200/60">
//           <div className="flex items-center justify-between text-sm text-gray-500">
//             <div className="flex items-center space-x-2">
//               <div className="w-2 h-2 bg-green-500 rounded-full"></div>
//               <span>{language === 'de' ? 'Online' : 'Online'}</span>
//             </div>
//             <span>v1.0.0</span>
//           </div>
//         </div>
//       </div>

//       {/* Content Area */}
//       <div className="flex-1">
//         {currentView === 'chat' && (
//           <div className="h-full flex flex-col">
//             {currentChat ? (
//               <div className="flex-1">
//                 <ChatInterface
//                   chatSession={currentChat}
//                   patientId={patient.id}
//                   language={language}
//                   onSendMessage={handleSendMessage}
//                 />
//               </div>
//             ) : (
//               <div className="flex-1 flex flex-col items-center justify-center bg-gray-300">
//                 <div className="text-center">
//                   <MessageCircle className="w-16 h-16 text-gray-400 mx-auto mb-4" />
//                   <h3 className="text-xl font-semibold text-gray-700 mb-2">
//                     {t.noChats}
//                   </h3>
//                   <p className="text-gray-500 mb-6">
//                     {t.startChat}
//                   </p>
//                   <button
//                     onClick={createNewChat}
//                     className="bg-gradient-to-br from-orange-500 to-orange-600 text-white rounded-[10px] py-3 px-6 font-semibold hover:from-orange-600 hover:to-orange-700 transition-all duration-200 shadow-sm hover:shadow-md flex items-center gap-2 mx-auto"
//                   >
//                     <Edit className="w-5 h-5" />
//                     {t.newChat}
//                   </button>
//                 </div>
//               </div>
//             )}
//           </div>
//         )}
        
//         {currentView === 'history' && (
//           <ChatHistory
//             chatSessions={chatSessions}
//             onSelectChat={(chat) => {
//               setCurrentChat(chat);
//               setCurrentView('chat');
//             }}
//             currentChatId={currentChat?.id}
//             language={language}
//           />
//         )}
        
//         {currentView === 'profile' && (
//           <PatientProfile
//             patient={patient}
//             onUpdatePatient={handleUpdatePatient}
//             language={language}
//           />
//         )}
//       </div>
//     </div>
//   );
// };

// export default PatientDashboard;