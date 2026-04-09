import { Injectable } from '@angular/core';
import { HubConnection, HubConnectionBuilder, LogLevel } from '@microsoft/signalr';
import { BehaviorSubject, Observable, Subject } from 'rxjs';
import { environment } from '@env';

export interface ApartamentoNotification {
  id: string;
  apartamentoId: number;
  codigo: string;
  tipo: 'CHECKIN' | 'CHECKOUT' | 'PAGAMENTO' | 'RESERVA' | 'LIMPEZA' | 'MANUTENCAO' | 'TRANSFERENCIA';
  status: string;
  hospede?: string;
  valor?: number;
  dataHora: Date;
  usuario: string;
  observacoes?: string;
  apartamentoOrigemId?: number;
  apartamentoDestinoId?: number;
}

export interface SystemNotification {
  id: string;
  tipo: 'INFO' | 'WARNING' | 'ERROR' | 'SUCCESS';
  titulo: string;
  mensagem: string;
  dataHora: Date;
  usuario?: string;
  modulo: string;
}

@Injectable({
  providedIn: 'root'
})
export class SignalRService {
  private hubConnection: HubConnection | null = null;
  private connectionState$ = new BehaviorSubject<boolean>(false);

  // Subjects para diferentes tipos de notificações
  private apartamentoNotifications$ = new Subject<ApartamentoNotification>();
  private systemNotifications$ = new Subject<SystemNotification>();
  private userNotifications$ = new Subject<any>();

  constructor() {
    this.startConnection();
  }

  // Observables públicos
  get isConnected$(): Observable<boolean> {
    return this.connectionState$.asObservable();
  }

  get apartamentoNotifications(): Observable<ApartamentoNotification> {
    return this.apartamentoNotifications$.asObservable();
  }

  get systemNotifications(): Observable<SystemNotification> {
    return this.systemNotifications$.asObservable();
  }

  get userNotifications(): Observable<any> {
    return this.userNotifications$.asObservable();
  }

  private getAuthToken(): string {
    const raw = localStorage.getItem('token') ?? '';
    return raw.startsWith('Bearer ') ? raw.replace('Bearer ', '') : raw;
  }

  /**
   * Inicia conexão com o SignalR Hub
   */
  private async startConnection(): Promise<void> {
    try {
      this.hubConnection = new HubConnectionBuilder()
        .withUrl(`${environment.API_URL_BASE}/hotelNotificationHub`, {
          accessTokenFactory: () => this.getAuthToken()
        })
        .withAutomaticReconnect([0, 2000, 10000, 30000])
        .configureLogging(LogLevel.Warning)
        .build();

      // Configurar event listeners
      this.setupEventListeners();

      // Iniciar conexão
      await this.hubConnection.start();
      console.log('✅ SignalR Connected to hotelNotificationHub');
      this.connectionState$.next(true);

      // Entrar no grupo do hotel
      await this.joinHotelGroup();

    } catch (error) {
      console.error('❌ Erro ao conectar SignalR:', error);
      this.connectionState$.next(false);

      // Tentar reconectar após 5 segundos
      setTimeout(() => this.startConnection(), 5000);
    }
  }

  /**
   * Configura os event listeners do SignalR
   */
  private setupEventListeners(): void {
    if (!this.hubConnection) return;

    // ReceiveNotification — evento genérico enviado pelo NotificationService
    this.hubConnection.on('ReceiveNotification', (msg: any) => {
      const tipo = msg?.type ?? '';
      if (tipo === 'checkin_realizado') {
        this.apartamentoNotifications$.next({
          id: msg.data?.CheckinId ?? '',
          apartamentoId: 0,
          codigo: msg.data?.ApartamentoCodigo ?? '',
          tipo: 'CHECKIN',
          status: 'OCUPADO',
          hospede: msg.data?.HospedeNome ?? '',
          dataHora: new Date(msg.timestamp),
          usuario: msg.userId ?? 'sistema',
          observacoes: msg.message
        });
      } else if (tipo === 'checkout_realizado') {
        this.apartamentoNotifications$.next({
          id: msg.data?.CheckinId ?? '',
          apartamentoId: 0,
          codigo: msg.data?.ApartamentoCodigo ?? '',
          tipo: 'CHECKOUT',
          status: 'DISPONIVEL',
          hospede: msg.data?.HospedeNome ?? '',
          dataHora: new Date(msg.timestamp),
          usuario: msg.userId ?? 'sistema',
          observacoes: msg.message
        });
      } else if (tipo === 'apartamento_status_changed') {
        this.apartamentoNotifications$.next({
          id: msg.data?.ApartamentoId ?? '',
          apartamentoId: 0,
          codigo: msg.data?.Codigo ?? '',
          tipo: 'MANUTENCAO',
          status: msg.data?.NovoStatus ?? '',
          dataHora: new Date(msg.timestamp),
          usuario: msg.userId ?? 'sistema',
          observacoes: msg.message
        });
      } else {
        this.systemNotifications$.next({
          id: msg.timestamp,
          tipo: msg.level === 4 ? 'ERROR' : msg.level === 3 ? 'WARNING' : msg.level === 2 ? 'SUCCESS' : 'INFO',
          titulo: msg.title,
          mensagem: msg.message,
          dataHora: new Date(msg.timestamp),
          modulo: tipo
        });
      }
    });

    // Notificações de apartamento (check-in, check-out, etc.)
    this.hubConnection.on('ApartamentoAtualizado', (notification: ApartamentoNotification) => {
      console.log('🏨 Apartamento atualizado:', notification);
      this.apartamentoNotifications$.next(notification);
    });

    // Notificações de sistema
    this.hubConnection.on('NotificacaoSistema', (notification: SystemNotification) => {
      console.log('🔔 Notificação do sistema:', notification);
      this.systemNotifications$.next(notification);
    });

    // Notificações específicas do usuário
    this.hubConnection.on('NotificacaoUsuario', (notification: any) => {
      console.log('👤 Notificação do usuário:', notification);
      this.userNotifications$.next(notification);
    });

    // Check-in realizado
    this.hubConnection.on('CheckinRealizado', (data: any) => {
      const notification: ApartamentoNotification = {
        id: data.id,
        apartamentoId: data.apartamentoId,
        codigo: data.apartamentoCodigo,
        tipo: 'CHECKIN',
        status: 'OCUPADO',
        hospede: data.hospede,
        valor: data.valor,
        dataHora: new Date(data.dataCheckin),
        usuario: data.usuario,
        observacoes: `Check-in realizado para ${data.hospede}`
      };
      this.apartamentoNotifications$.next(notification);
    });

    // Check-out realizado
    this.hubConnection.on('CheckoutRealizado', (data: any) => {
      const notification: ApartamentoNotification = {
        id: data.id,
        apartamentoId: data.apartamentoId,
        codigo: data.apartamentoCodigo,
        tipo: 'CHECKOUT',
        status: 'DISPONIVEL',
        hospede: data.hospede,
        valor: data.valorTotal,
        dataHora: new Date(data.dataCheckout),
        usuario: data.usuario,
        observacoes: `Check-out realizado para ${data.hospede}`
      };
      this.apartamentoNotifications$.next(notification);
    });

    // Pagamento recebido
    this.hubConnection.on('PagamentoRecebido', (data: any) => {
      const notification: ApartamentoNotification = {
        id: data.id,
        apartamentoId: data.apartamentoId,
        codigo: data.apartamentoCodigo,
        tipo: 'PAGAMENTO',
        status: data.statusPagamento,
        hospede: data.hospede,
        valor: data.valor,
        dataHora: new Date(data.dataPagamento),
        usuario: data.usuario,
        observacoes: `Pagamento de ${data.valor} recebido`
      };
      this.apartamentoNotifications$.next(notification);
    });

    // Reserva criada/atualizada
    this.hubConnection.on('ReservaAtualizada', (data: any) => {
      const notification: ApartamentoNotification = {
        id: data.id,
        apartamentoId: data.apartamentoId,
        codigo: data.apartamentoCodigo,
        tipo: 'RESERVA',
        status: 'RESERVADO',
        hospede: data.hospede,
        dataHora: new Date(data.dataReserva),
        usuario: data.usuario,
        observacoes: `Reserva ${data.acao} para ${data.hospede}`
      };
      this.apartamentoNotifications$.next(notification);
    });

    // Status de limpeza atualizado
    this.hubConnection.on('StatusLimpezaAtualizado', (data: any) => {
      const notification: ApartamentoNotification = {
        id: data.id,
        apartamentoId: data.apartamentoId,
        codigo: data.apartamentoCodigo,
        tipo: 'LIMPEZA',
        status: data.statusLimpeza,
        dataHora: new Date(),
        usuario: data.usuario,
        observacoes: `Status de limpeza: ${data.statusLimpeza}`
      };
      this.apartamentoNotifications$.next(notification);
    });

    // 🏨 Transferência realizada
    this.hubConnection.on('TransferenciaRealizada', (data: any) => {
      console.log('🔄 Transferência realizada via SignalR:', data);
      const notification: ApartamentoNotification = {
        id: data.id,
        apartamentoId: data.apartamentoDestinoId,
        codigo: data.apartamentoDestinoCodigo,
        tipo: 'TRANSFERENCIA',
        status: 'TRANSFERIDO',
        hospede: data.hospede,
        dataHora: new Date(data.dataTransferencia),
        usuario: data.usuario,
        observacoes: `Hóspede transferido de ${data.apartamentoOrigemCodigo} para ${data.apartamentoDestinoCodigo}`,
        apartamentoOrigemId: data.apartamentoOrigemId,
        apartamentoDestinoId: data.apartamentoDestinoId
      };
      this.apartamentoNotifications$.next(notification);
    });

    // Eventos de conexão
    this.hubConnection.onreconnecting(() => {
      console.log('🔄 SignalR Reconectando...');
      this.connectionState$.next(false);
    });

    this.hubConnection.onreconnected(() => {
      console.log('✅ SignalR Reconectado');
      this.connectionState$.next(true);
      this.joinHotelGroup();
    });

    this.hubConnection.onclose(() => {
      console.log('❌ SignalR Desconectado');
      this.connectionState$.next(false);
    });
  }

  /**
   * Entra no grupo do hotel para receber notificações
   */
  private async joinHotelGroup(): Promise<void> {
    if (this.hubConnection?.state === 'Connected') {
      try {
        await this.hubConnection.invoke('JoinHotelGroup', 'HOTEL_PRINCIPAL');
        console.log('🏨 Entrou no grupo do hotel');
      } catch (error) {
        console.error('Erro ao entrar no grupo do hotel:', error);
      }
    }
  }

  /**
   * Sair do grupo do hotel
   */
  private async leaveHotelGroup(): Promise<void> {
    if (this.hubConnection?.state === 'Connected') {
      try {
        await this.hubConnection.invoke('LeaveHotelGroup', 'HOTEL_PRINCIPAL');
        console.log('🚪 Saiu do grupo do hotel');
      } catch (error) {
        console.error('Erro ao sair do grupo do hotel:', error);
      }
    }
  }

  /**
   * Envia notificação para outros usuários
   */
  async sendNotificationToUsers(notification: SystemNotification): Promise<void> {
    if (this.hubConnection?.state === 'Connected') {
      try {
        await this.hubConnection.invoke('SendNotificationToUsers', notification);
      } catch (error) {
        console.error('Erro ao enviar notificação:', error);
      }
    }
  }

  /**
   * Notifica atualização de apartamento
   */
  async notifyApartamentoUpdate(notification: ApartamentoNotification): Promise<void> {
    if (this.hubConnection?.state === 'Connected') {
      try {
        await this.hubConnection.invoke('NotifyApartamentoUpdate', notification);
      } catch (error) {
        console.error('Erro ao notificar atualização de apartamento:', error);
      }
    }
  }

  /**
   * Desconecta do SignalR
   */
  async disconnect(): Promise<void> {
    if (this.hubConnection) {
      await this.leaveHotelGroup();
      await this.hubConnection.stop();
      this.connectionState$.next(false);
    }
  }

  /**
   * Verifica se está conectado
   */
  get isConnected(): boolean {
    return this.hubConnection?.state === 'Connected';
  }

  /**
   * Obtém o estado da conexão
   */
  get connectionState(): string {
    return this.hubConnection?.state || 'Disconnected';
  }
}
