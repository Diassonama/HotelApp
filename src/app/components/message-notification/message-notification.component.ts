/**
 * 💬 Componente de Notificação de Mensagens
 * @version 1.0.0
 * @author Hotel System Team
 * @since 2025-01-18
 */

import { Component, OnInit, OnDestroy } from '@angular/core';
import { Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';
import { MessageService } from '../../services/message.service';
import { MessageNotification } from '../../models/message.model';
import { Router } from '@angular/router';

@Component({
  selector: 'app-message-notification',
  templateUrl: './message-notification.component.html',
  styleUrls: ['./message-notification.component.scss']
})
export class MessageNotificationComponent implements OnInit, OnDestroy {
  private destroy$ = new Subject<void>();

  unreadCount = 0;
  notifications: MessageNotification[] = [];
  showNotifications = false;

  constructor(
    private messageService: MessageService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.setupSubscriptions();
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  /**
   * Configura observáveis
   */
  private setupSubscriptions(): void {
    // Contador de não lidas
   /*  this.messageService.unreadCount$
      .pipe(takeUntil(this.destroy$))
      .subscribe(count => {
        this.unreadCount = count;
      });

    // Notificações
    this.messageService.notifications$
      .pipe(takeUntil(this.destroy$))
      .subscribe(notifications => {
        this.notifications = notifications;
      }); */
  }

  /**
   * Mostra/esconde notificações
   */
  toggleNotifications(): void {
    this.showNotifications = !this.showNotifications;
  }

  /**
   * Navega para página de mensagens
   */
  goToMessages(): void {
    this.router.navigate(['/messages']);
    this.showNotifications = false;
  }

  /**
   * Obtém iniciais do nome do usuário
   */
  getUserInitials(name: string): string {
    return name
      .split(' ')
      .map(word => word.charAt(0))
      .join('')
      .toUpperCase()
      .substring(0, 2);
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
}
