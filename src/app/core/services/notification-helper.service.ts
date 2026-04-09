import { Injectable } from '@angular/core';
import { SignalRService, ApartamentoNotification, SystemNotification } from './signalr.service';

@Injectable({
  providedIn: 'root'
})
export class NotificationHelperService {

  constructor(private signalRService: SignalRService) {}

  /**
   * Notifica check-in realizado
   */
  async notifyCheckin(data: {
    apartamentoId: number;
    apartamentoCodigo: string;
    hospede: string;
    valor: number;
    usuario: string;
  }): Promise<void> {
    const notification: ApartamentoNotification = {
      id: Date.now().toString(),
      apartamentoId: data.apartamentoId,
      codigo: data.apartamentoCodigo,
      tipo: 'CHECKIN',
      status: 'OCUPADO',
      hospede: data.hospede,
      valor: data.valor,
      dataHora: new Date(),
      usuario: data.usuario,
      observacoes: `Check-in realizado para ${data.hospede}`
    };

    await this.signalRService.notifyApartamentoUpdate(notification);
  }

  /**
   * Notifica check-out realizado
   */
  async notifyCheckout(data: {
    apartamentoId: number;
    apartamentoCodigo: string;
    hospede: string;
    valorTotal: number;
    usuario: string;
  }): Promise<void> {
    const notification: ApartamentoNotification = {
      id: Date.now().toString(),
      apartamentoId: data.apartamentoId,
      codigo: data.apartamentoCodigo,
      tipo: 'CHECKOUT',
      status: 'DISPONIVEL',
      hospede: data.hospede,
      valor: data.valorTotal,
      dataHora: new Date(),
      usuario: data.usuario,
      observacoes: `Check-out realizado para ${data.hospede}. Total: R$ ${data.valorTotal}`
    };

    await this.signalRService.notifyApartamentoUpdate(notification);
  }

  /**
   * Notifica pagamento recebido
   */
  async notifyPayment(data: {
    apartamentoId: number;
    apartamentoCodigo: string;
    hospede: string;
    valor: number;
    tipoPagamento: string;
    usuario: string;
  }): Promise<void> {
    const notification: ApartamentoNotification = {
      id: Date.now().toString(),
      apartamentoId: data.apartamentoId,
      codigo: data.apartamentoCodigo,
      tipo: 'PAGAMENTO',
      status: 'PAGO',
      hospede: data.hospede,
      valor: data.valor,
      dataHora: new Date(),
      usuario: data.usuario,
      observacoes: `Pagamento de R$ ${data.valor} recebido via ${data.tipoPagamento}`
    };

    await this.signalRService.notifyApartamentoUpdate(notification);
  }

  /**
   * Notifica reserva criada/atualizada
   */
  async notifyReservation(data: {
    apartamentoId: number;
    apartamentoCodigo: string;
    hospede: string;
    dataReserva: Date;
    acao: 'criada' | 'atualizada' | 'cancelada';
    usuario: string;
  }): Promise<void> {
    const notification: ApartamentoNotification = {
      id: Date.now().toString(),
      apartamentoId: data.apartamentoId,
      codigo: data.apartamentoCodigo,
      tipo: 'RESERVA',
      status: data.acao === 'cancelada' ? 'DISPONIVEL' : 'RESERVADO',
      hospede: data.hospede,
      dataHora: new Date(),
      usuario: data.usuario,
      observacoes: `Reserva ${data.acao} para ${data.hospede} em ${data.dataReserva.toLocaleDateString('pt-BR')}`
    };

    await this.signalRService.notifyApartamentoUpdate(notification);
  }

  /**
   * Notifica atualização de status de limpeza
   */
  async notifyCleaningStatus(data: {
    apartamentoId: number;
    apartamentoCodigo: string;
    status: 'LIMPO' | 'SUJO' | 'LIMPANDO' | 'MANUTENCAO';
    usuario: string;
  }): Promise<void> {
    const notification: ApartamentoNotification = {
      id: Date.now().toString(),
      apartamentoId: data.apartamentoId,
      codigo: data.apartamentoCodigo,
      tipo: 'LIMPEZA',
      status: data.status,
      dataHora: new Date(),
      usuario: data.usuario,
      observacoes: `Status de limpeza alterado para: ${data.status}`
    };

    await this.signalRService.notifyApartamentoUpdate(notification);
  }

  /**
   * Notifica manutenção programada
   */
  async notifyMaintenance(data: {
    apartamentoId: number;
    apartamentoCodigo: string;
    tipoManutencao: string;
    descricao: string;
    usuario: string;
  }): Promise<void> {
    const notification: ApartamentoNotification = {
      id: Date.now().toString(),
      apartamentoId: data.apartamentoId,
      codigo: data.apartamentoCodigo,
      tipo: 'MANUTENCAO',
      status: 'MANUTENCAO',
      dataHora: new Date(),
      usuario: data.usuario,
      observacoes: `${data.tipoManutencao}: ${data.descricao}`
    };

    await this.signalRService.notifyApartamentoUpdate(notification);
  }

  /**
   * Envia notificação do sistema
   */
  async sendSystemNotification(data: {
    tipo: 'INFO' | 'WARNING' | 'ERROR' | 'SUCCESS';
    titulo: string;
    mensagem: string;
    modulo: string;
    usuario?: string;
  }): Promise<void> {
    const notification: SystemNotification = {
      id: Date.now().toString(),
      tipo: data.tipo,
      titulo: data.titulo,
      mensagem: data.mensagem,
      dataHora: new Date(),
      usuario: data.usuario,
      modulo: data.modulo
    };

    await this.signalRService.sendNotificationToUsers(notification);
  }

  /**
   * Shortcuts para notificações comuns do sistema
   */
  async notifySuccess(titulo: string, mensagem: string, modulo: string): Promise<void> {
    await this.sendSystemNotification({
      tipo: 'SUCCESS',
      titulo,
      mensagem,
      modulo
    });
  }

  async notifyError(titulo: string, mensagem: string, modulo: string): Promise<void> {
    await this.sendSystemNotification({
      tipo: 'ERROR',
      titulo,
      mensagem,
      modulo
    });
  }

  async notifyWarning(titulo: string, mensagem: string, modulo: string): Promise<void> {
    await this.sendSystemNotification({
      tipo: 'WARNING',
      titulo,
      mensagem,
      modulo
    });
  }

  async notifyInfo(titulo: string, mensagem: string, modulo: string): Promise<void> {
    await this.sendSystemNotification({
      tipo: 'INFO',
      titulo,
      mensagem,
      modulo
    });
  }

  /**
   * Verifica se SignalR está conectado
   */
  get isConnected(): boolean {
    return this.signalRService.isConnected;
  }

  /**
   * Observable para status da conexão
   */
  get connectionStatus$() {
    return this.signalRService.isConnected$;
  }
}
