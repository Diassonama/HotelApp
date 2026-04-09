/**
 * 💬 Sistema de Mensagens - Modelos de Dados
 * @version 1.0.0
 * @author Hotel System Team
 * @since 2025-01-18
 */

export interface User {
  id: number;
  name: string;
  email: string;
  avatar?: string;
  isOnline: boolean;
  lastSeen?: Date;
  role: string;
}

export interface Message {
  id: number;
  senderId: number;
  receiverId: number;
  content: string;
  timestamp: Date;
  isRead: boolean;
  messageType: 'text' | 'file' | 'image';
  attachmentUrl?: string;
  conversationId: string;
}

export interface Conversation {
  id: string;
  participants: User[];
  lastMessage?: Message;
  unreadCount: number;
  updatedAt: Date;
}

export interface MessageNotification {
  id: number;
  message: Message;
  sender: User;
  isNew: boolean;
  timestamp: Date;
}

export interface OnlineStatus {
  userId: number;
  isOnline: boolean;
  lastSeen: Date;
}
