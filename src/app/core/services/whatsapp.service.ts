import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { catchError, map } from 'rxjs/operators';
import { environment } from '../../../environments/environment';

export interface WhatsAppMessage {
  to: string;
  type: 'text' | 'document' | 'template';
  content: {
    text?: string;
    document?: {
      link: string;
      filename: string;
      caption?: string;
    };
    template?: {
      name: string;
      language: string;
      components: any[];
    };
  };
}

export interface WhatsAppContact {
  name: string;
  phone: string;
}

@Injectable({
  providedIn: 'root'
})
export class WhatsAppService {

  private readonly apiUrl = `${environment.API_URL_BASE}/whatsapp`;
  private readonly whatsAppApiUrl = 'https://graph.facebook.com/v18.0';
  
  // Configurações do WhatsApp Business (configurar no environment.ts)
  private readonly phoneNumberId = ''; // Configure no environment
  private readonly accessToken = ''; // Configure no environment

  constructor(private http: HttpClient) {}

  /**
   * Envia mensagem de texto via WhatsApp
   */
  sendTextMessage(phone: string, message: string): Observable<any> {
    const whatsAppMessage: WhatsAppMessage = {
      to: this.formatPhoneNumber(phone),
      type: 'text',
      content: {
        text: message
      }
    };

    return this.sendMessage(whatsAppMessage);
  }

  /**
   * Envia documento PDF via WhatsApp
   */
  sendDocument(phone: string, documentUrl: string, filename: string, caption?: string): Observable<any> {
    const whatsAppMessage: WhatsAppMessage = {
      to: this.formatPhoneNumber(phone),
      type: 'document',
      content: {
        document: {
          link: documentUrl,
          filename: filename,
          caption: caption
        }
      }
    };

    return this.sendMessage(whatsAppMessage);
  }

  /**
   * Envia factura via WhatsApp
   */
  sendInvoiceViaWhatsApp(facturaId: string, contact: WhatsAppContact): Observable<any> {
    const payload = {
      facturaId: facturaId,
      phone: this.formatPhoneNumber(contact.phone),
      customerName: contact.name
    };

    return this.http.post(`${this.apiUrl}/send-invoice`, payload)
      .pipe(
        catchError(this.handleError)
      );
  }

  /**
   * Envia template de notificação de check-in
   */
  sendCheckinNotification(phone: string, guestName: string, roomNumber: string, checkInDate: string): Observable<any> {
    const message = `🏨 *Check-in Confirmado*\n\n` +
                   `Olá ${guestName}!\n\n` +
                   `Seu check-in foi realizado com sucesso:\n` +
                   `🏠 Quarto: ${roomNumber}\n` +
                   `📅 Data: ${checkInDate}\n\n` +
                   `Tenha uma excelente estadia! 😊`;

    return this.sendTextMessage(phone, message);
  }

  /**
   * Envia template de notificação de pagamento
   */
  sendPaymentConfirmation(phone: string, guestName: string, amount: number, invoiceNumber: string): Observable<any> {
    const message = `💳 *Pagamento Confirmado*\n\n` +
                   `Olá ${guestName}!\n\n` +
                   `Confirmamos o recebimento do seu pagamento:\n` +
                   `💰 Valor: ${amount.toLocaleString('pt-AO', { style: 'currency', currency: 'AOA' })}\n` +
                   `📄 Factura: ${invoiceNumber}\n\n` +
                   `Obrigado pela preferência! 🙏`;

    return this.sendTextMessage(phone, message);
  }

  /**
   * Envia lembrete de pagamento pendente
   */
  sendPaymentReminder(phone: string, guestName: string, amount: number, dueDate: string): Observable<any> {
    const message = `⏰ *Lembrete de Pagamento*\n\n` +
                   `Olá ${guestName}!\n\n` +
                   `Lembramos que você possui um pagamento pendente:\n` +
                   `💰 Valor: ${amount.toLocaleString('pt-AO', { style: 'currency', currency: 'AOA' })}\n` +
                   `📅 Vencimento: ${dueDate}\n\n` +
                   `Para evitar transtornos, realize o pagamento o quanto antes.\n\n` +
                   `Dúvidas? Entre em contato conosco! 📞`;

    return this.sendTextMessage(phone, message);
  }

  /**
   * Verifica se o número está registrado no WhatsApp
   */
  checkWhatsAppNumber(phone: string): Observable<boolean> {
    return this.http.get(`${this.apiUrl}/check-number/${this.formatPhoneNumber(phone)}`)
      .pipe(
        map((response: any) => response.isValid),
        catchError(() => throwError('Erro ao verificar número'))
      );
  }

  /**
   * Obtém templates disponíveis
   */
  getAvailableTemplates(): Observable<any[]> {
    return this.http.get<any[]>(`${this.apiUrl}/templates`)
      .pipe(
        catchError(this.handleError)
      );
  }

  /**
   * Método privado para enviar mensagem via WhatsApp API
   */
  private sendMessage(message: WhatsAppMessage): Observable<any> {
    const headers = new HttpHeaders({
      'Authorization': `Bearer ${this.accessToken}`,
      'Content-Type': 'application/json'
    });

    const body = this.buildWhatsAppApiBody(message);

    return this.http.post(`${this.whatsAppApiUrl}/${this.phoneNumberId}/messages`, body, { headers })
      .pipe(
        catchError(this.handleError)
      );
  }

  /**
   * Constrói o corpo da requisição para a API do WhatsApp
   */
  private buildWhatsAppApiBody(message: WhatsAppMessage): any {
    const baseBody = {
      messaging_product: 'whatsapp',
      to: message.to
    };

    switch (message.type) {
      case 'text':
        return {
          ...baseBody,
          type: 'text',
          text: {
            body: message.content.text
          }
        };

      case 'document':
        return {
          ...baseBody,
          type: 'document',
          document: {
            link: message.content.document?.link,
            filename: message.content.document?.filename,
            caption: message.content.document?.caption
          }
        };

      case 'template':
        return {
          ...baseBody,
          type: 'template',
          template: message.content.template
        };

      default:
        throw new Error('Tipo de mensagem não suportado');
    }
  }

  /**
   * Formata número de telefone para o padrão WhatsApp (+244xxxxxxxxx)
   */
  private formatPhoneNumber(phone: string): string {
    // Remove todos os caracteres não numéricos
    let cleanPhone = phone.replace(/\D/g, '');
    
    // Se não começa com 244 (código de Angola), adiciona
    if (!cleanPhone.startsWith('244')) {
      // Remove o primeiro 0 se existir e adiciona 244
      if (cleanPhone.startsWith('0')) {
        cleanPhone = '244' + cleanPhone.substring(1);
      } else {
        cleanPhone = '244' + cleanPhone;
      }
    }
    
    return cleanPhone;
  }

  /**
   * Valida formato do número de telefone
   */
  isValidPhoneNumber(phone: string): boolean {
    const cleanPhone = this.formatPhoneNumber(phone);
    // Números de Angola têm 9 dígitos após o código do país (244)
    return /^244\d{9}$/.test(cleanPhone);
  }

  /**
   * Tratamento de erros
   */
  private handleError(error: any): Observable<never> {
    let errorMessage = 'Erro ao enviar mensagem via WhatsApp';
    
    if (error.error?.error?.message) {
      errorMessage = error.error.error.message;
    } else if (error.message) {
      errorMessage = error.message;
    }
    
    console.error('WhatsApp Service Error:', error);
    return throwError(errorMessage);
  }

  /**
   * Gera link de WhatsApp Web para envio manual
   */
  generateWhatsAppWebLink(phone: string, message: string): string {
    const formattedPhone = this.formatPhoneNumber(phone);
    const encodedMessage = encodeURIComponent(message);
    return `https://wa.me/${formattedPhone}?text=${encodedMessage}`;
  }

  /**
   * Abre WhatsApp Web em nova aba
   */
  openWhatsAppWeb(phone: string, message: string): void {
    const link = this.generateWhatsAppWebLink(phone, message);
    window.open(link, '_blank');
  }
}
