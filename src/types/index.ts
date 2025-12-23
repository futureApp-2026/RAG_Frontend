export interface Patient {
  id: string;
  name: string;
  email: string;
  phone?: string;
  dateOfBirth: string;
  createdAt: string;
  language: 'de' | 'en';
}

// Use this interface for messages (aligned with backend ChatMessageResponse)
export interface Message {
  id: string;
  chat_session_id?: string; // Optional for frontend
  patient_id?: string; // Backend uses patient_id
  user_id?: string; // Backend field
  type: 'text' | 'image' | 'audio';
  content: string;
  is_user: boolean; // Backend uses is_user
  timestamp: string;
  audio_url?: string; // Backend uses audio_url
  image_url?: string; // Backend uses image_url
  // For frontend compatibility
  isUser?: boolean;
  patientId?: string;
  audioUrl?: string;
  imageUrl?: string;
}

export interface ChatSession {
  id: string;
  patient_id: string; // Use patient_id to match backend
  title: string;
  created_at: string;
  updated_at: string;
  messages: Message[];
  // For frontend compatibility
  patientId?: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface MedicalResponse {
  response: string;
  confidence: number;
  sources?: string[];
  suggestedQuestions?: string[];
}

export interface User {
  id: number;
  name: string;
  username: string;
  role: string;
  isactive: boolean;
  createddate: string;
}

// Remove duplicate Message interface

// import exp from "constants";

// export interface Patient {
//   id: string;
//   name: string;
//   email: string;
//   phone?: string;
//   dateOfBirth: string;
//   createdAt: string;
//   language: 'de' | 'en';
// }

// export interface ChatMessage {
//   id: string;
//   patientId: string;
//   type: 'text' | 'image' | 'audio';
//   content: string;
//   isUser: boolean;
//   timestamp: string;
//   audioUrl?: string;
//   imageUrl?: string;
// }

// export interface ChatSession {
//   id: string;
//   patientId?: string;
//   title: string;
//   createdAt: string;
//   updatedAt: string;
//   messages: ChatMessage[];
// }

// export interface MedicalResponse {
//   response: string;
//   confidence: number;
//   sources?: string[];
//   suggestedQuestions?: string[];
// }

// export interface User {
//   id: number;
//   name: string;
//   username: string;
//   role: string;
//   isactive: boolean;
//   createddate: string;
// }

// export interface Message {
//   id: string;
//   chatSessionId?: string; // Optional for frontend usage
//   patientId?: string; // Optional for frontend usage
//   userId?: string; // Backend field
//   type: 'text' | 'image' | 'audio';
//   content: string;
//   isUser: boolean;
//   timestamp: string;
//   audioUrl?: string;
//   imageUrl?: string;
//   chatId?: string;
//   // Backend specific fields
//   user_id?: number;
//   chat_session_id?: number;
//   is_user?: boolean;
//   created_at?: string;
// }