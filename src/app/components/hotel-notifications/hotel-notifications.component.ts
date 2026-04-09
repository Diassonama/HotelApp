import { Component, OnInit, OnDestroy, ViewChild, ElementRef } from '@angular/core';
import { SignalRService, ApartamentoNotification, SystemNotification } from '../../core/services/signalr.service';
import { Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';

@Component({
  selector: 'app-hotel-notifications',
  templateUrl: './hotel-notifications.component.html',
  styleUrls: ['./hotel-notifications.component.scss']
})
export class HotelNotificationsComponent implements OnInit, OnDestroy {
  @ViewChild('notificationSound') notificationSound!: ElementRef<HTMLAudioElement>;

  private destroy$ = new Subject<void>();

  // Estados da conexão
  isConnected = false;
  connectionState = 'Disconnected';

  // Notificações
  apartamentoNotifications: ApartamentoNotification[] = [];
  systemNotifications: SystemNotification[] = [];

  // Controles de exibição
  showNotifications = false;
  maxNotifications = 10;
  soundEnabled = true;

  // Contadores
  unreadCount = 0;

  constructor(private signalRService: SignalRService) {}

  ngOnInit(): void {
    this.setupSubscriptions();
    this.loadSavedSettings();
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  /**
   * Configura as subscrições do SignalR
   */
  private setupSubscriptions(): void {
    // Estado da conexão
    this.signalRService.isConnected$
      .pipe(takeUntil(this.destroy$))
      .subscribe((connected: boolean) => {
        this.isConnected = connected;
        this.connectionState = this.signalRService.connectionState;
      });

    // Notificações de apartamento
    this.signalRService.apartamentoNotifications
      .pipe(takeUntil(this.destroy$))
      .subscribe((notification: ApartamentoNotification) => {
        this.handleApartamentoNotification(notification);
      });

    // Notificações do sistema
    this.signalRService.systemNotifications
      .pipe(takeUntil(this.destroy$))
      .subscribe((notification: SystemNotification) => {
        this.handleSystemNotification(notification);
      });

    // Notificações do usuário
    this.signalRService.userNotifications
      .pipe(takeUntil(this.destroy$))
      .subscribe((notification: any) => {
        console.log('Notificação do usuário:', notification);
        this.showToast(notification.titulo, notification.mensagem, 'info');
      });
  }

  /**
   * Manipula notificações de apartamento
   */
  private handleApartamentoNotification(notification: ApartamentoNotification): void {
    // Adicionar à lista
    this.apartamentoNotifications.unshift(notification);

    // Manter apenas as últimas notificações
    if (this.apartamentoNotifications.length > this.maxNotifications) {
      this.apartamentoNotifications = this.apartamentoNotifications.slice(0, this.maxNotifications);
    }

    this.unreadCount++;

    // Exibir toast baseado no tipo
    const message = this.formatApartamentoMessage(notification);
    const type = this.getNotificationTypeClass(notification.tipo);

    this.showToast(`Apartamento ${notification.codigo}`, message, type);

    // Tocar som se habilitado
    if (this.soundEnabled) {
      this.playNotificationSound();
    }

    // Salvar no localStorage
    this.saveNotificationToStorage(notification);
  }

  /**
   * Manipula notificações do sistema
   */
  private handleSystemNotification(notification: SystemNotification): void {
    this.systemNotifications.unshift(notification);

    if (this.systemNotifications.length > this.maxNotifications) {
      this.systemNotifications = this.systemNotifications.slice(0, this.maxNotifications);
    }

    const type = notification.tipo.toLowerCase();
    this.showToast(notification.titulo, notification.mensagem, type);

    if (this.soundEnabled && notification.tipo !== 'INFO') {
      this.playNotificationSound();
    }
  }

  /**
   * Formata mensagem de apartamento
   */
  private formatApartamentoMessage(notification: ApartamentoNotification): string {
    switch (notification.tipo) {
      case 'CHECKIN':
        return `Check-in: ${notification.hospede} - ${notification.valor ? 'R$ ' + notification.valor : ''}`;
      case 'CHECKOUT':
        return `Check-out: ${notification.hospede} - Total: R$ ${notification.valor || 0}`;
      case 'PAGAMENTO':
        return `Pagamento recebido: R$ ${notification.valor} - ${notification.hospede}`;
      case 'RESERVA':
        return `Reserva: ${notification.hospede}`;
      case 'LIMPEZA':
        return `Status de limpeza: ${notification.status}`;
      case 'MANUTENCAO':
        return `Manutenção: ${notification.observacoes}`;
      default:
        return notification.observacoes || 'Atualização no apartamento';
    }
  }

  /**
   * Obtém classe CSS para o tipo de notificação
   */
  getNotificationTypeClass(tipo: string): string {
    switch (tipo) {
      case 'CHECKIN': return 'success';
      case 'CHECKOUT': return 'info';
      case 'PAGAMENTO': return 'success';
      case 'RESERVA': return 'primary';
      case 'LIMPEZA': return 'warning';
      case 'MANUTENCAO': return 'danger';
      default: return 'secondary';
    }
  }

  /**
   * Obtém ícone para o tipo de notificação
   */
  getNotificationIcon(tipo: string): string {
    switch (tipo) {
      case 'CHECKIN': return 'fas fa-sign-in-alt';
      case 'CHECKOUT': return 'fas fa-sign-out-alt';
      case 'PAGAMENTO': return 'fas fa-money-bill-wave';
      case 'RESERVA': return 'fas fa-calendar-check';
      case 'LIMPEZA': return 'fas fa-broom';
      case 'MANUTENCAO': return 'fas fa-tools';
      default: return 'fas fa-bell';
    }
  }

  /**
   * Exibe toast de notificação
   */
  private showToast(title: string, message: string, type: string): void {
    // Implementar toast usando biblioteca de sua escolha
    // Exemplo com Sweet Alert, Toastr, ou toast nativo do Angular Material
    console.log(`Toast ${type}: ${title} - ${message}`);

    // Exemplo simples com alert nativo (substituir por toast real)
    if (type === 'danger' || type === 'error') {
      // Para notificações críticas, mostrar alerta
      setTimeout(() => {
        if (confirm(`${title}\n${message}\n\nDeseja ver mais detalhes?`)) {
          this.showNotifications = true;
        }
      }, 1000);
    }
  }

  /**
   * Toca som de notificação
   */
  private playNotificationSound(): void {
    try {
      if (this.notificationSound?.nativeElement) {
        this.notificationSound.nativeElement.play().catch(error => {
          console.log('Não foi possível reproduzir som:', error);
        });
      }
    } catch (error) {
      console.log('Erro ao reproduzir som:', error);
    }
  }

  /**
   * Alterna exibição do painel de notificações
   */
  toggleNotifications(): void {
    this.showNotifications = !this.showNotifications;
    if (this.showNotifications) {
      this.unreadCount = 0;
    }
  }

  /**
   * Marca notificação como lida
   */
  markAsRead(index: number, type: 'apartamento' | 'sistema'): void {
    if (type === 'apartamento') {
      this.apartamentoNotifications[index] = {
        ...this.apartamentoNotifications[index],
        // Adicionar propriedade 'lida' se necessário
      };
    } else {
      this.systemNotifications[index] = {
        ...this.systemNotifications[index],
        // Adicionar propriedade 'lida' se necessário
      };
    }
  }

  /**
   * Remove notificação
   */
  removeNotification(index: number, type: 'apartamento' | 'sistema'): void {
    if (type === 'apartamento') {
      this.apartamentoNotifications.splice(index, 1);
    } else {
      this.systemNotifications.splice(index, 1);
    }
  }

  /**
   * Limpa todas as notificações
   */
  clearAllNotifications(): void {
    this.apartamentoNotifications = [];
    this.systemNotifications = [];
    this.unreadCount = 0;
    localStorage.removeItem('hotel_notifications');
  }

  /**
   * Alterna som das notificações
   */
  toggleSound(): void {
    this.soundEnabled = !this.soundEnabled;
    this.saveSetting('soundEnabled', this.soundEnabled);
  }

  /**
   * Obtém status da conexão com cor
   */
  getConnectionStatusClass(): string {
    return this.isConnected ? 'text-success' : 'text-danger';
  }

  /**
   * Obtém texto do status da conexão
   */
  getConnectionStatusText(): string {
    return this.isConnected ? 'Conectado' : 'Desconectado';
  }

  /**
   * Formata data/hora
   */
  formatDateTime(date: Date): string {
    return new Date(date).toLocaleString('pt-BR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  }

  /**
   * Salva notificação no localStorage
   */
  private saveNotificationToStorage(notification: ApartamentoNotification): void {
    try {
      const saved = JSON.parse(localStorage.getItem('hotel_notifications') || '[]');
      saved.unshift(notification);

      // Manter apenas as últimas 50 notificações
      if (saved.length > 50) {
        saved.splice(50);
      }

      localStorage.setItem('hotel_notifications', JSON.stringify(saved));
    } catch (error) {
      console.error('Erro ao salvar notificação:', error);
    }
  }

  /**
   * Carrega configurações salvas
   */
  private loadSavedSettings(): void {
    const soundEnabled = localStorage.getItem('notification_sound');
    if (soundEnabled !== null) {
      this.soundEnabled = JSON.parse(soundEnabled);
    }

    // Carregar notificações salvas
    try {
      const saved = JSON.parse(localStorage.getItem('hotel_notifications') || '[]');
      this.apartamentoNotifications = saved.slice(0, this.maxNotifications);
    } catch (error) {
      console.error('Erro ao carregar notificações salvas:', error);
    }
  }

  /**
   * Salva configuração
   */
  private saveSetting(key: string, value: any): void {
    localStorage.setItem(`notification_${key}`, JSON.stringify(value));
  }
}
