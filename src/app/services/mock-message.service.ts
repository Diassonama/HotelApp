/**
 * 💬 Dados Mock para Sistema de Mensagens
 * @version 1.0.0
 * @author Hotel System Team
 * @since 2025-01-18
 */

import { Injectable } from '@angular/core';
import { Observable, of, BehaviorSubject } from 'rxjs';
import { delay } from 'rxjs/operators';
import {
  Message,
  Conversation,
  User,
  MessageNotification
} from '../models/message.model';

@Injectable({
  providedIn: 'root'
})
export class MockMessageService {
  private currentUserId = 1;

  // Dados mock de usuários
  private mockUsers: User[] = [
    {
      id: 1,
      name: 'João Silva',
      email: 'joao.silva@hotel.com',
      isOnline: true,
      role: 'Administrador'
    },
    {
      id: 2,
      name: 'Maria Santos',
      email: 'maria.santos@hotel.com',
      isOnline: true,
      role: 'Recepcionista'
    },
    {
      id: 3,
      name: 'Pedro Costa',
      email: 'pedro.costa@hotel.com',
      isOnline: false,
      lastSeen: new Date(Date.now() - 3600000), // 1 hora atrás
      role: 'Gerente'
    },
    {
      id: 4,
      name: 'Ana Oliveira',
      email: 'ana.oliveira@hotel.com',
      isOnline: true,
      role: 'Housekeeping'
    },
    {
      id: 5,
      name: 'Carlos Pereira',
      email: 'carlos.pereira@hotel.com',
      isOnline: false,
      lastSeen: new Date(Date.now() - 7200000), // 2 horas atrás
      role: 'Manutenção'
    }
  ];

  // Dados mock de mensagens
  private mockMessages: Message[] = [
    {
      id: 1,
      senderId: 2,
      receiverId: 1,
      content: 'Olá! Preciso de ajuda com uma reserva.',
      timestamp: new Date(Date.now() - 300000), // 5 min atrás
      isRead: false,
      messageType: 'text',
      conversationId: '1-2'
    },
    {
      id: 2,
      senderId: 1,
      receiverId: 2,
      content: 'Claro! Em que posso ajudar?',
      timestamp: new Date(Date.now() - 240000), // 4 min atrás
      isRead: true,
      messageType: 'text',
      conversationId: '1-2'
    },
    {
      id: 3,
      senderId: 2,
      receiverId: 1,
      content: 'O hóspede do quarto 205 quer mudar a data de check-out.',
      timestamp: new Date(Date.now() - 180000), // 3 min atrás
      isRead: false,
      messageType: 'text',
      conversationId: '1-2'
    },
    {
      id: 4,
      senderId: 3,
      receiverId: 1,
      content: 'Relatório de ocupação pronto para revisão.',
      timestamp: new Date(Date.now() - 900000), // 15 min atrás
      isRead: false,
      messageType: 'text',
      conversationId: '1-3'
    },
    {
      id: 5,
      senderId: 4,
      receiverId: 1,
      content: 'Limpeza do 3º andar concluída.',
      timestamp: new Date(Date.now() - 1800000), // 30 min atrás
      isRead: true,
      messageType: 'text',
      conversationId: '1-4'
    }
  ];

  private conversationsSubject = new BehaviorSubject<Conversation[]>([]);
  private unreadCountSubject = new BehaviorSubject<number>(0);
  private notificationsSubject = new BehaviorSubject<MessageNotification[]>([]);

  constructor() {
    this.initializeMockData();
  }

  /**
   * Inicializa dados mock
   */
  private initializeMockData(): void {
    const conversations = this.generateMockConversations();
    this.conversationsSubject.next(conversations);
    this.updateUnreadCount();
    this.generateNotifications();
  }

  /**
   * Gera conversas mock
   */
  private generateMockConversations(): Conversation[] {
    const conversations: Conversation[] = [];

    // Agrupar mensagens por conversa
    const conversationMap = new Map<string, Message[]>();

    this.mockMessages.forEach(message => {
      const convId = message.conversationId;
      if (!conversationMap.has(convId)) {
        conversationMap.set(convId, []);
      }
      conversationMap.get(convId)!.push(message);
    });

    // Criar conversas
    conversationMap.forEach((messages, convId) => {
      const sortedMessages = messages.sort((a, b) =>
        new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
      );

      const lastMessage = sortedMessages[0];
      const unreadCount = messages.filter(m =>
        m.receiverId === this.currentUserId && !m.isRead
      ).length;

      // Encontrar participante (que não seja o usuário atual)
      const participantId = lastMessage.senderId === this.currentUserId
        ? lastMessage.receiverId
        : lastMessage.senderId;

      const participant = this.mockUsers.find(u => u.id === participantId);

      if (participant) {
        conversations.push({
          id: convId,
          participants: [participant],
          lastMessage,
          unreadCount,
          updatedAt: lastMessage.timestamp
        });
      }
    });

    return conversations.sort((a, b) =>
      new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()
    );
  }

  /**
   * Atualiza contador de não lidas
   */
  private updateUnreadCount(): void {
    const unreadCount = this.mockMessages.filter(m =>
      m.receiverId === this.currentUserId && !m.isRead
    ).length;

    this.unreadCountSubject.next(unreadCount);
  }

  /**
   * Gera notificações
   */
  private generateNotifications(): void {
    const unreadMessages = this.mockMessages.filter(m =>
      m.receiverId === this.currentUserId && !m.isRead
    );

    const notifications: MessageNotification[] = unreadMessages.map(message => {
      const sender = this.mockUsers.find(u => u.id === message.senderId)!;

      return {
        id: message.id,
        message,
        sender,
        isNew: true,
        timestamp: message.timestamp
      };
    });

    this.notificationsSubject.next(notifications);
  }

  // ======================================
  // MÉTODOS PÚBLICOS (Interface do serviço)
  // ======================================

  /**
   * Observáveis públicos
   */
  get conversations$() { return this.conversationsSubject.asObservable(); }
  get unreadCount$() { return this.unreadCountSubject.asObservable(); }
  get notifications$() { return this.notificationsSubject.asObservable(); }
  get onlineUsers$() {
    return of(this.mockUsers.filter(u => u.isOnline));
  }

  /**
   * Obtém conversas
   */
  getConversations(): Observable<Conversation[]> {
    return of(this.conversationsSubject.value).pipe(delay(500));
  }

  /**
   * Obtém mensagens de uma conversa
   */
  getMessages(conversationId: string): Observable<Message[]> {
    const messages = this.mockMessages
      .filter(m => m.conversationId === conversationId)
      .sort((a, b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime());

    return of(messages).pipe(delay(300));
  }

  /**
   * Envia mensagem
   */
  sendMessage(receiverId: number, content: string): Observable<Message> {
    const conversationId = [this.currentUserId, receiverId].sort().join('-');

    const newMessage: Message = {
      id: Date.now(),
      senderId: this.currentUserId,
      receiverId,
      content,
      timestamp: new Date(),
      isRead: false,
      messageType: 'text',
      conversationId
    };

    this.mockMessages.push(newMessage);

    // Atualizar conversas
    const conversations = this.generateMockConversations();
    this.conversationsSubject.next(conversations);

    return of(newMessage).pipe(delay(200));
  }

  /**
   * Marca conversa como lida
   */
  markConversationAsRead(conversationId: string): Observable<any> {
    this.mockMessages.forEach(message => {
      if (message.conversationId === conversationId &&
          message.receiverId === this.currentUserId) {
        message.isRead = true;
      }
    });

    // Atualizar dados
    const conversations = this.generateMockConversations();
    this.conversationsSubject.next(conversations);
    this.updateUnreadCount();
    this.generateNotifications();

    return of(true).pipe(delay(100));
  }

  /**
   * Obtém usuários
   */
  getUsers(): Observable<User[]> {
    return of(this.mockUsers.filter(u => u.id !== this.currentUserId)).pipe(delay(300));
  }

  /**
   * Busca usuários
   */
  searchUsers(query: string): Observable<User[]> {
    const filtered = this.mockUsers.filter(user =>
      user.id !== this.currentUserId &&
      (user.name.toLowerCase().includes(query.toLowerCase()) ||
       user.email.toLowerCase().includes(query.toLowerCase()) ||
       user.role.toLowerCase().includes(query.toLowerCase()))
    );

    return of(filtered).pipe(delay(200));
  }

  /**
   * Inicia nova conversa
   */
  startConversation(userId: number): Observable<Conversation> {
    const participant = this.mockUsers.find(u => u.id === userId)!;
    const conversationId = [this.currentUserId, userId].sort().join('-');

    const conversation: Conversation = {
      id: conversationId,
      participants: [participant],
      unreadCount: 0,
      updatedAt: new Date()
    };

    return of(conversation).pipe(delay(200));
  }

  /**
   * Limpa notificações
   */
  clearNotifications(): void {
    this.notificationsSubject.next([]);
  }

  /**
   * Marca mensagem como lida
   */
  markAsRead(messageId: number): Observable<any> {
    const message = this.mockMessages.find(m => m.id === messageId);
    if (message) {
      message.isRead = true;
      this.updateUnreadCount();
      this.generateNotifications();
    }

    return of(true).pipe(delay(100));
  }
}
