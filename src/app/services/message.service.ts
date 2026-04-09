/**
 * 💬 Serviço de Sistema de Mensagens
 * @version 1.0.0
 * @author Hotel System Team
 * @since 2025-01-18
 */

import { Injectable, OnDestroy } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { BehaviorSubject, Observable, Subject, interval } from 'rxjs';
import { map, takeUntil, tap } from 'rxjs/operators';
import { environment } from '../../environments/environment';
import {
  Message,
  Conversation,
  User,
  MessageNotification,
  OnlineStatus
} from '../models/message.model';
import { MockMessageService } from './mock-message.service';
import { UsersService } from 'app/core/services';

@Injectable({
  providedIn: 'root'
})
export class MessageService implements OnDestroy {
  private readonly API_URL = `${environment.API_URL_BASE}${environment.API_URL_PATH}/messages`;
  private readonly API_URL_GEN = `${environment.API_URL_BASE}${environment.API_URL_PATH}`;
  private readonly USE_MOCK = false ;//environment.isDevelopment; // Usar mock em desenvolvimento

  // Estados observáveis
  private conversationsSubject = new BehaviorSubject<Conversation[]>([]);
  private unreadCountSubject = new BehaviorSubject<number>(0);
  private onlineUsersSubject = new BehaviorSubject<User[]>([]);
  private notificationsSubject = new BehaviorSubject<MessageNotification[]>([]);

  public conversations$ = this.conversationsSubject.asObservable();
  public unreadCount$ = this.unreadCountSubject.asObservable();
  public onlineUsers$ = this.onlineUsersSubject.asObservable();
  public notifications$ = this.notificationsSubject.asObservable();
  private destroySubject: Subject<void> = new Subject();
  constructor(
    private http: HttpClient,
    private mockService: MockMessageService,
    private userService: UsersService
  ) {
    this.initializeService();
  }

  /**
   * Inicializa o serviço
   */
  private initializeService(): void {
    if (this.USE_MOCK) {
      this.initializeMockService();
    } else {
      this.initializePolling();
    }
  }

  /**
   * Inicializa serviço mock
   */
  private initializeMockService(): void {
    // Conectar aos observáveis do mock service
    this.mockService.conversations$.subscribe(conversations => {
      this.conversationsSubject.next(conversations);
    });

    this.mockService.unreadCount$.subscribe(count => {
      this.unreadCountSubject.next(count);
    });

    this.mockService.onlineUsers$.subscribe(users => {
      this.onlineUsersSubject.next(users);
    });

    this.mockService.notifications$.subscribe(notifications => {
      this.notificationsSubject.next(notifications);
    });
  }

  /**
   * Inicializa polling para atualizações em tempo real
   */
  private initializePolling(): void {
    // Verifica novas mensagens a cada 10 segundos
    interval(10000).subscribe(() => {
      this.checkForNewMessages();
      this.updateOnlineUsers();
    });
  }

  /**
   * Obtém todas as conversas do usuário
   */
  getConversations(): Observable<Conversation[]> {
    if (this.USE_MOCK) {
      return this.mockService.getConversations();
    }

    return this.http.get<Conversation[]>(`${this.API_URL}/conversations`)
      .pipe(
        tap(conversations => {
          this.conversationsSubject.next(conversations);
          this.updateUnreadCount(conversations);
        })
      );
  }

  /**
   * Obtém mensagens de uma conversa específica
   */
  getMessages(conversationId: string, page: number = 1): Observable<Message[]> {
    if (this.USE_MOCK) {
      return this.mockService.getMessages(conversationId);
    }

    return this.http.get<Message[]>(`${this.API_URL}/conversation/${conversationId}/messages?page=${page}`);
  }

  /**
   * Envia uma nova mensagem
   */
  sendMessage(receiverId: number, content: string, messageType: 'text' | 'file' | 'image' = 'text'): Observable<Message> {
    if (this.USE_MOCK) {
      return this.mockService.sendMessage(receiverId, content);
    }

    const messageData = {
      receiverId,
      content,
      messageType,
      timestamp: new Date()
    };

    return this.http.post<Message>(`${this.API_URL}/send`, messageData)
      .pipe(
        tap(message => {
          this.addMessageToConversations(message);
        })
      );
  }

  /**
   * Marca mensagem como lida
   */
  markAsRead(messageId: number): Observable<any> {
    if (this.USE_MOCK) {
      return this.mockService.markAsRead(messageId);
    }

    return this.http.put(`${this.API_URL}/${messageId}/read`, {})
      .pipe(
        tap(() => {
          this.updateMessageReadStatus(messageId);
        })
      );
  }

  /**
   * Marca todas as mensagens de uma conversa como lidas
   */
  markConversationAsRead(conversationId: string): Observable<any> {
    if (this.USE_MOCK) {
      return this.mockService.markConversationAsRead(conversationId);
    }

    return this.http.put(`${this.API_URL}/conversation/${conversationId}/read`, {})
      .pipe(
        tap(() => {
          this.updateConversationReadStatus(conversationId);
        })
      );
  }



  /**
   * Obtém lista de usuários do sistema
   */
  getUsers(): Observable<User[]> {
    if (this.USE_MOCK) {
      return this.mockService.getUsers();
    }

    return this.userService.loadAll({})
      .pipe(
        takeUntil(this.destroySubject),
        map((res: any) => {
          console.log('Dados dos usuários:', res.data);

          // Transformar os dados do backend para o formato User[] esperado
          if (res.data && Array.isArray(res.data)) {
            return res.data.map((user: any) => ({
              id: user.id || user.userId,
              name: user.nome || user.name || `${user.firstName || ''} ${user.lastName || ''}`.trim(),
              email: user.email || user.emailAddress || '',
              isOnline: false, // Default - pode ser atualizado posteriormente
              role: user.perfil || user.role || user.tipoUsuario || 'Usuário',
              avatar: user.avatar || user.foto || undefined,
              lastSeen: user.lastSeen ? new Date(user.lastSeen) : undefined
            } as User));
          }

          return [];
        }),
        tap((users: User[]) => {
          console.log('Usuários transformados:', users);
        })
      );
  }

  /**
   * Busca usuários por nome
   */
  searchUsers(query: string): Observable<User[]> {
    if (this.USE_MOCK) {
      return this.mockService.searchUsers(query);
    }

    // Buscar todos os usuários e filtrar localmente
    return this.getUsers().pipe(
      map((users: User[]) => {
        return users.filter(user =>
          user.name.toLowerCase().includes(query.toLowerCase()) ||
          user.email.toLowerCase().includes(query.toLowerCase()) ||
          user.role.toLowerCase().includes(query.toLowerCase())
        );
      })
    );
  }

  /**
   * Inicia nova conversa com usuário
   */
  startConversation(userId: number): Observable<Conversation> {
    if (this.USE_MOCK) {
      return this.mockService.startConversation(userId);
    }

   // return this.http.post<Conversation>(`${this.API_URL}/conversations/start`, { userId });
   return this.http.post<Conversation>(`${this.API_URL}/conversations/start`, {
    userId: userId, // opcional


    // id: conversationId,
     // participants: [participant],
     // unreadCount: 0,
     // updatedAt: new Date()
  });
  }

  /**
   * Limpa notificações
   */
  clearNotifications(): void {
    if (this.USE_MOCK) {
      this.mockService.clearNotifications();
      return;
    }

    this.notificationsSubject.next([]);
  }

  /**
   * Verifica novas mensagens
   */
  private checkForNewMessages(): void {
    this.http.get<MessageNotification[]>(`${this.API_URL_GEN}/MessageNotifications`)
      .subscribe(notifications => {
        console.log('Notificações recebidas:', notifications);
        this.notificationsSubject.next(notifications);
        if (notifications.length > 0) {
          this.refreshConversations();
        }
      });
  }

  /**
   * Atualiza lista de usuários online
   */
  private updateOnlineUsers(): void {
    if (this.USE_MOCK) {
      return; // Mock service já gerencia isso
    }

    // Usar o serviço de usuário para obter dados atualizados
    this.getUsers().subscribe(users => {
      // Atualizar status online (implementar lógica específica conforme necessário)
      const onlineUsers = users.filter(user => user.isOnline);
      this.onlineUsersSubject.next(onlineUsers);
    }, error => {
      console.error('Erro ao atualizar usuários online:', error);
    });
  }

  /**
   * Atualiza contador de mensagens não lidas
   */
  private updateUnreadCount(conversations: Conversation[]): void {
    const unreadCount = conversations.reduce((total, conv) => total + conv.unreadCount, 0);
    this.unreadCountSubject.next(unreadCount);
  }

  /**
   * Adiciona nova mensagem às conversas
   */
  private addMessageToConversations(message: Message): void {
    const conversations = this.conversationsSubject.value;
    const conversationId = this.generateConversationId(message.senderId, message.receiverId);

    const existingConversation = conversations.find(c => c.id === conversationId);

    if (existingConversation) {
      existingConversation.lastMessage = message;
      existingConversation.updatedAt = message.timestamp;
    }

    this.conversationsSubject.next([...conversations]);
  }

  /**
   * Gera ID único para conversa
   */
  private generateConversationId(userId1: number, userId2: number): string {
    return [userId1, userId2].sort().join('-');
  }

  /**
   * Atualiza status de leitura da mensagem
   */
  private updateMessageReadStatus(messageId: number): void {
    const conversations = this.conversationsSubject.value;
    conversations.forEach(conv => {
      if (conv.lastMessage?.id === messageId) {
        conv.lastMessage.isRead = true;
        conv.unreadCount = Math.max(0, conv.unreadCount - 1);
      }
    });

    this.conversationsSubject.next([...conversations]);
    this.updateUnreadCount(conversations);
  }

  /**
   * Atualiza status de leitura da conversa
   */
  private updateConversationReadStatus(conversationId: string): void {
    const conversations = this.conversationsSubject.value;
    const conversation = conversations.find(c => c.id === conversationId);

    if (conversation) {
      conversation.unreadCount = 0;
      if (conversation.lastMessage) {
        conversation.lastMessage.isRead = true;
      }
    }

    this.conversationsSubject.next([...conversations]);
    this.updateUnreadCount(conversations);
  }

  /**
   * Atualiza lista de conversas
   */
  private refreshConversations(): void {
    this.getConversations().subscribe();
  }

  /**
   * Cleanup ao destruir o serviço
   */
  ngOnDestroy(): void {
    this.destroySubject.next();
    this.destroySubject.complete();
  }
}
