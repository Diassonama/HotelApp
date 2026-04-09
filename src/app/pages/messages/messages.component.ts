/**
 * 💬 Componente Principal do Sistema de Mensagens
 * @version 1.0.0
 * @author Hotel System Team
 * @since 2025-01-18
 */

import { Component, OnInit, OnDestroy } from '@angular/core';
import { Observable, Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';
import { MessageService } from '../../services/message.service';
import {
  Conversation,
  Message,
  User,
  MessageNotification
} from '../../models/message.model';

@Component({
  selector: 'app-messages',
  templateUrl: './messages.component.html',
  styleUrls: ['./messages.component.scss']
})
export class MessagesComponent implements OnInit, OnDestroy {
  private destroy$ = new Subject<void>();

  // Estados do componente
  conversations: Conversation[] = [];
  selectedConversation: Conversation | null = null;
  messages: Message[] = [];
  users: User[] = [];
  onlineUsers: User[] = [];
  notifications: MessageNotification[] = [];

  // Estados da UI
  isLoading = false;
  showUserList = false;
  showNotifications = false;
  newMessageContent = '';
  searchQuery = '';
  unreadCount = 0;
  userSendId:any
  // Filtros e pesquisa
  filteredUsers: User[] = [];
  searchResults: User[] = [];

  constructor(private messageService: MessageService) {}

  ngOnInit(): void {
   /*  this.initializeComponent();
    this.setupSubscriptions();
    this.loadInitialData(); */
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  /**
   * Inicializa configurações do componente
   */
  private initializeComponent(): void {
    this.isLoading = true;
  }

  /**
   * Configura observáveis
   */
  private setupSubscriptions(): void {
    // Conversas
   /*  this.messageService.conversations$
      .pipe(takeUntil(this.destroy$))
      .subscribe(conversations => {
        console.log(conversations);
        this.conversations = conversations;
        this.isLoading = false;
      });

    // Contador de não lidas
    this.messageService.unreadCount$
      .pipe(takeUntil(this.destroy$))
      .subscribe(count => {
        this.unreadCount = count;
      });

    // Usuários online
    this.messageService.onlineUsers$
      .pipe(takeUntil(this.destroy$))
      .subscribe(users => {
        this.onlineUsers = users;
      });

    // Notificações
    this.messageService.notifications$
      .pipe(takeUntil(this.destroy$))
      .subscribe(notifications => {
        this.notifications = notifications;
        if (notifications.length > 0) {
          this.showNotificationAlert();
        }
      }); */
  }

  /**
   * Carrega dados iniciais
   */
  private loadInitialData(): void {
   /*  this.messageService.getConversations().subscribe(res => {console.log(res)});
    this.messageService.getUsers().subscribe(users => {
      this.users = users;
      this.filteredUsers = users;
    }); */
  }

  /**
   * Seleciona uma conversa
   */
  selectConversation(conversation: Conversation): void {
    this.selectedConversation = conversation;
    this.loadMessages(conversation.id);
    this.markConversationAsRead(conversation.id);
  }

  /**
   * Carrega mensagens da conversa
   */
  private loadMessages(conversationId: string): void {
    /* this.messageService.getMessages(conversationId)
      .subscribe(messages => {
        console.log(messages);
        this.messages = messages;
      }); */
  }

  /**
   * Marca conversa como lida
   */
  private markConversationAsRead(conversationId: string): void {
    this.messageService.markConversationAsRead(conversationId).subscribe();
  }

  /**
   * Manipula pressionar Enter no campo de mensagem
   */
  onEnterPress(event: KeyboardEvent): void {
    if (!event.shiftKey) {
      event.preventDefault();
      this.sendMessage();
    }
  }

  /**
   * Envia nova mensagem
   */
  sendMessage(): void {
    if (!this.newMessageContent.trim() || !this.selectedConversation) {
      return;
    }

    const receiverId = this.userSendId; //this.getReceiverId();

    if (!receiverId || receiverId === 0) {
      console.error('Não foi possível determinar o destinatário da mensagem');
      return;
    }

    console.log('Enviando mensagem para ID:', receiverId, 'Conteúdo:', this.newMessageContent);

    this.messageService.sendMessage(receiverId, this.newMessageContent)
      .subscribe(message => {
        this.messages.push(message);
        this.newMessageContent = '';
        this.scrollToBottom();
      });
  }

  /**
   * Obtém ID do destinatário
   */
  private getReceiverId(): number {
    if (!this.selectedConversation || !this.selectedConversation.participants || this.selectedConversation.participants.length === 0) {
      console.error('Conversa selecionada inválida ou sem participantes');
      return 0;
    }

    const currentUserId = this.getCurrentUserId();
    console.log('ID do usuário atual:', currentUserId);

    // Encontrar o participante que NÃO é o usuário atual
    const otherParticipant = this.selectedConversation.participants.find(
      participant => participant.id !== currentUserId
    );

    if (!otherParticipant) {
      console.error('Não foi possível encontrar o destinatário na conversa');
      return 0;
    }

    return otherParticipant.id;
  }

  /**
   * Inicia nova conversa
   */
  startNewConversation(user: User): void {
    console.log('Iniciando nova conversa com:', user);
    this.userSendId=user.id
    this.messageService.startConversation(user.id)
      .subscribe(conversation => {
        this.conversations.unshift(conversation);
        console.log('Nova conversa iniciada:', conversation);
        this.selectConversation(conversation);
        this.showUserList = false;
      });
  }

  /**
   * Pesquisa usuários
   */
  searchUsers(): void {
    if (!this.searchQuery.trim()) {
      this.searchResults = [];
      return;
    }

    this.messageService.searchUsers(this.searchQuery)
      .subscribe(users => {
        this.searchResults = users;
      });
  }

  /**
   * Filtra usuários na lista
   */
  filterUsers(): void {
    if (!this.searchQuery.trim()) {
      this.filteredUsers = this.users;
      return;
    }

    this.filteredUsers = this.users.filter(user =>
      user.name.toLowerCase().includes(this.searchQuery.toLowerCase()) ||
      user.email.toLowerCase().includes(this.searchQuery.toLowerCase())
    );
  }

  /**
   * Mostra lista de usuários
   */
  toggleUserList(): void {
    this.showUserList = !this.showUserList;
    if (this.showUserList) {
      this.searchQuery = '';
      this.filteredUsers = this.users;
    }
  }

  /**
   * Mostra/esconde notificações
   */
  toggleNotifications(): void {
    this.showNotifications = !this.showNotifications;
    if (this.showNotifications) {
      setTimeout(() => {
        this.messageService.clearNotifications();
      }, 3000);
    }
  }

  /**
   * Exibe alerta de nova notificação
   */
  private showNotificationAlert(): void {
    // Implementar notificação visual/sonora
    console.log('Nova mensagem recebida!');
  }

  /**
   * Rola para baixo na área de mensagens
   */
  private scrollToBottom(): void {
    setTimeout(() => {
      const messagesContainer = document.querySelector('.messages-container');
      if (messagesContainer) {
        messagesContainer.scrollTop = messagesContainer.scrollHeight;
      }
    }, 100);
  }

  /**
   * Formata timestamp da mensagem
   */
  formatMessageTime(timestamp: Date): string {
    const now = new Date();
    const messageDate = new Date(timestamp);
    const diffHours = Math.abs(now.getTime() - messageDate.getTime()) / 36e5;

    if (diffHours < 1) {
      return 'Agora mesmo';
    } else if (diffHours < 24) {
      return messageDate.toLocaleTimeString('pt-PT', {
        hour: '2-digit',
        minute: '2-digit'
      });
    } else {
      return messageDate.toLocaleDateString('pt-PT', {
        day: '2-digit',
        month: '2-digit'
      });
    }
  }

  /**
   * Verifica se usuário está online
   */
  isUserOnline(userId: number): boolean {
    return this.onlineUsers.some(user => user.id === userId);
  }

  /**
   * Obtém iniciais do nome do usuário
   */
  getUserInitials(name: string): string {
    if (!name || typeof name !== 'string') {
      return '??';
    }

    return name
      .trim()
      .split(' ')
      .filter(word => word.length > 0)
      .map(word => word.charAt(0))
      .join('')
      .toUpperCase()
      .substring(0, 2) || '??';
  }

  /**
   * Obtém ID do usuário atual
   * TODO: Implementar de acordo com o sistema de autenticação
   */
  getCurrentUserId(): number {
    // TODO: Implementar conforme o sistema de autenticação do projeto
    // Por exemplo: return this.authService.getCurrentUser()?.id || 1;

    // Por enquanto, usar ID 1 (João Silva) que é consistente com o mock service
    // Este ID corresponde ao usuário administrador nos dados mock
    return 1;
  }
}
