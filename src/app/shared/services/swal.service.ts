import Swal, { SweetAlertIcon, SweetAlertResult } from 'sweetalert2';

export interface SwalConfig {
  title: string;
  text?: string;
  icon?: SweetAlertIcon;
  confirmButtonText?: string;
  cancelButtonText?: string;
  denyButtonText?: string;
  showCancelButton?: boolean;
  showDenyButton?: boolean;
  customClass?: string;
  html?: string;
}

export interface PaymentSwalConfig {
  invoiceNumber: string;
  totalAmount: string;
  customerName?: string;
}

export interface InvoiceOptionsSwalConfig {
  invoiceNumber: string;
  totalPaid: string;
}

export class SwalService {
  /**
   * Configuração padrão para alertas do sistema hoteleiro com design moderno
   */
  private static getDefaultConfig(): any {
    return {
      customClass: {
        popup: 'modern-swal-popup',
        title: 'modern-swal-title',
        htmlContainer: 'modern-swal-content',
        confirmButton: 'modern-swal-btn modern-swal-btn-confirm',
        cancelButton: 'modern-swal-btn modern-swal-btn-cancel',
        denyButton: 'modern-swal-btn modern-swal-btn-deny',
        actions: 'modern-swal-actions',
        loader: 'modern-swal-loader',
        icon: 'modern-swal-icon'
      },
      buttonsStyling: false,
      reverseButtons: true,
      focusConfirm: false,
      allowEscapeKey: true,
      allowOutsideClick: false,
      showCancelButton: false,
      showClass: {
        popup: 'swal2-show-modern',
        backdrop: 'swal2-backdrop-show-modern'
      },
      hideClass: {
        popup: 'swal2-hide-modern',
        backdrop: 'swal2-backdrop-hide-modern'
      }
    };
  }

  /**
   * Exibe um alerta de sucesso
   */
  static async success(title: string, text?: string): Promise<SweetAlertResult> {
    return await Swal.fire({
      ...this.getDefaultConfig(),
      title,
      text,
      icon: 'success',
      confirmButtonText: '✓ OK',
      showCancelButton: false,
      timer: 3000,
      timerProgressBar: true,
      customClass: {
       // ...this.getDefaultConfig().customClass,
        confirmButton: 'modern-swal-btn modern-swal-btn-success',
        popup: 'modern-swal-popup success-popup'
      }
    });
  }

  /**
   * Exibe um alerta de erro
   */
  static async error(title: string, text?: string): Promise<SweetAlertResult> {
    return await Swal.fire({
      ...this.getDefaultConfig(),
      title,
      text,
      icon: 'error',
      confirmButtonText: '🔄 Tentar Novamente',
      showCancelButton: false,
      customClass: {
       // ...this.getDefaultConfig().customClass,
        confirmButton: 'modern-swal-btn modern-swal-btn-danger',
        popup: 'modern-swal-popup error-popup'
      }
    });
  }

  /**
   * Exibe um alerta de confirmação
   */
  static async confirm(title: string, text?: string, confirmText = 'Confirmar', cancelText = 'Cancelar'): Promise<SweetAlertResult> {
    return await Swal.fire({
      ...this.getDefaultConfig(),
      title,
      text,
      icon: 'question',
      showCancelButton: true,
      confirmButtonText: `✓ ${confirmText}`,
      cancelButtonText: `✕ ${cancelText}`,
      customClass: {
     //   ...this.getDefaultConfig().customClass,
        confirmButton: 'modern-swal-btn modern-swal-btn-confirm',
        cancelButton: 'modern-swal-btn modern-swal-btn-cancel'
      }
    });
  }

  /**
   * Exibe um alerta de aviso
   */
  static async warning(title: string, text?: string): Promise<SweetAlertResult> {
    return await Swal.fire({
      ...this.getDefaultConfig(),
      title,
      text,
      icon: 'warning',
      confirmButtonText: '⚠️ Entendi',
      showCancelButton: false,
      customClass: {
       // ...this.getDefaultConfig().customClass,
        confirmButton: 'modern-swal-btn modern-swal-btn-warning'
      }
    });
  }

  /**
   * Exibe um alerta de informação
   */
  static async info(title: string, text?: string): Promise<SweetAlertResult> {
    return await Swal.fire({
      ...this.getDefaultConfig(),
      title,
      text,
      icon: 'info',
      confirmButtonText: 'ℹ️ OK',
      showCancelButton: false,
      customClass: {
        //...this.getDefaultConfig().customClass,
        confirmButton: 'modern-swal-btn modern-swal-btn-info'
      }
    });
  }

  /**
   * Confirmação de pagamento estilizada
   */
  static async confirmPayment(config: PaymentSwalConfig): Promise<SweetAlertResult> {
    return await Swal.fire({
      ...this.getDefaultConfig(),
      title: `💳 Confirmar Pagamento`,
      html: `
        <div style="text-align: left; margin: 1.5rem 0; background: #f8fafc; padding: 1.5rem; border-radius: 12px; border: 1px solid #e2e8f0;">
          <div style="display: flex; justify-content: space-between; margin-bottom: 1rem; padding-bottom: 0.5rem; border-bottom: 1px solid #e2e8f0;">
            <span style="font-weight: 600; color: #64748b;">Factura:</span>
            <span style="color: #667eea; font-weight: 700; font-size: 1.1rem;">${config.invoiceNumber}</span>
          </div>
          <div style="display: flex; justify-content: space-between; margin-bottom: 1rem; padding-bottom: 0.5rem; border-bottom: 1px solid #e2e8f0;">
            <span style="font-weight: 600; color: #64748b;">Total:</span>
            <span style="color: #10b981; font-weight: 700; font-size: 1.25rem;">${config.totalAmount}</span>
          </div>
          ${config.customerName ? `
          <div style="display: flex; justify-content: space-between; margin-bottom: 0.5rem;">
            <span style="font-weight: 600; color: #64748b;">Cliente:</span>
            <span style="font-weight: 600; color: #1f2937;">${config.customerName}</span>
          </div>
          ` : ''}
        </div>
        <p style="color: #6b7280; font-size: 0.95rem; margin-top: 1rem;">
          Confirma o processamento deste pagamento?
        </p>
      `,
      icon: 'question',
      showCancelButton: true,
      confirmButtonText: '✓ Confirmar Pagamento',
      cancelButtonText: '✕ Cancelar',
      customClass: {
        ...this.getDefaultConfig().customClass,
        confirmButton: 'modern-swal-btn modern-swal-btn-success',
        cancelButton: 'modern-swal-btn modern-swal-btn-cancel'
      }
    });
  }

  /**
   * Opções após pagamento com design melhorado
   */
  static async invoiceOptions(config: InvoiceOptionsSwalConfig): Promise<SweetAlertResult> {
    return await Swal.fire({
      ...this.getDefaultConfig(),
      title: `✅ Pagamento Realizado`,
      html: `
        <div style="text-align: center; margin: 1.5rem 0;">
          <div style="background: linear-gradient(135deg, #d1fae5 0%, #a7f3d0 100%); padding: 1.5rem; border-radius: 12px; margin-bottom: 1.5rem; border: 1px solid #6ee7b7;">
            <div style="color: #059669; font-size: 1.2rem; font-weight: 700; margin-bottom: 0.5rem;">
              Recibo: ${config.invoiceNumber}
            </div>
            <div style="color: #047857; font-size: 1.1rem; font-weight: 600;">
              Valor: ${config.totalPaid}
            </div>
          </div>
          <p style="color: #6b7280; margin-bottom: 1.5rem;">
            O que deseja fazer com o recibo?
          </p>
        </div>
      `,
      icon: 'success',
      showDenyButton: true,
      showCancelButton: true,
      confirmButtonText: '🖨️ Imprimir',
      denyButtonText: 'PDF',
      cancelButtonText: '📧 Enviar por Email',
      customClass: {
        ...this.getDefaultConfig().customClass,
        confirmButton: 'modern-swal-btn modern-swal-btn-info',
        denyButton: 'modern-swal-btn modern-swal-btn-warning',
        cancelButton: 'modern-swal-btn modern-swal-btn-cancel'
      }
    });
  }

  /**
   * Solicita email do usuário
   */
  static async getEmail(title: string = 'Informe o Email'): Promise<string | null> {
    const { value: email } = await Swal.fire({
      ...this.getDefaultConfig(),
      title,
      input: 'email',
      inputLabel: 'Endereço de email:',
      inputPlaceholder: 'exemplo@email.com',
      showCancelButton: true,
      confirmButtonText: '📧 Enviar',
      cancelButtonText: '✕ Cancelar',
      inputValidator: (value) => {
        if (!value) {
          return 'Você precisa inserir um email!';
        }
        if (!value.includes('@')) {
          return 'Email inválido!';
        }
      },
      customClass: {
        ...this.getDefaultConfig().customClass,
        confirmButton: 'modern-swal-btn modern-swal-btn-info',
        cancelButton: 'modern-swal-btn modern-swal-btn-cancel',
        input: 'modern-swal-input'
      }
    });

    return email || null;
  }

  /**
   * Confirmação de exclusão com design moderno
   */
  static async confirmDelete(itemName: string): Promise<SweetAlertResult> {
    return await Swal.fire({
      ...this.getDefaultConfig(),
      title: '🗑️ Confirmar Exclusão',
      html: `
        <div style="text-align: center; margin: 1rem 0;">
          <div style="background: #fef2f2; padding: 1rem; border-radius: 8px; margin-bottom: 1rem; border: 1px solid #fecaca;">
            <p style="color: #dc2626; font-weight: 600; margin: 0;">
              Esta ação não poderá ser desfeita!
            </p>
          </div>
          <p style="color: #6b7280;">
            Deseja realmente excluir <strong>${itemName}</strong>?
          </p>
        </div>
      `,
      icon: 'warning',
      showCancelButton: true,
      confirmButtonText: '🗑️ Sim, Excluir',
      cancelButtonText: '✕ Cancelar',
      customClass: {
        ...this.getDefaultConfig().customClass,
        confirmButton: 'modern-swal-btn modern-swal-btn-danger',
        cancelButton: 'modern-swal-btn modern-swal-btn-cancel'
      }
    });
  }

  /**
   * Notificação de email enviado
   */
  static async emailSent(email: string): Promise<SweetAlertResult> {
    return await Swal.fire({
      ...this.getDefaultConfig(),
      title: '📧 Email Enviado!',
      html: `
        <div style="text-align: center; margin: 1rem 0;">
          <div style="background: #f0f9ff; padding: 1rem; border-radius: 8px; margin-bottom: 1rem; border: 1px solid #7dd3fc;">
            <p style="color: #0369a1; font-weight: 600; margin: 0;">
              Email enviado com sucesso para:
            </p>
            <p style="color: #0284c7; font-weight: 700; margin: 0.5rem 0 0 0;">
              ${email}
            </p>
          </div>
        </div>
      `,
      icon: 'success',
      confirmButtonText: '✓ OK',
      showCancelButton: false,
      timer: 3000,
      timerProgressBar: true,
      customClass: {
        ...this.getDefaultConfig().customClass,
        confirmButton: 'modern-swal-btn modern-swal-btn-success'
      }
    });
  }

  /**
   * Loading personalizado
   */
  static async showLoading(title: string = 'Processando...', text?: string): Promise<void> {
    Swal.fire({
      ...this.getDefaultConfig(),
      title,
      text,
      didOpen: () => {
        Swal.showLoading();
      },
      allowOutsideClick: false,
      allowEscapeKey: false,
      showConfirmButton: false,
      customClass: {
        //...this.getDefaultConfig().customClass,
        popup: 'modern-swal-popup loading-popup'
      }
    });
  }

  /**
   * Fecha o loading
   */
  static closeLoading(): void {
    Swal.close();
  }

  /**
   * Confirmação personalizada
   */
  static async customConfirm(config: SwalConfig): Promise<SweetAlertResult> {
    return await Swal.fire({
      ...this.getDefaultConfig(),
      title: config.title,
      text: config.text,
      html: config.html,
      icon: config.icon || 'question',
      showCancelButton: config.showCancelButton !== false,
      showDenyButton: config.showDenyButton || false,
      confirmButtonText: config.confirmButtonText || '✓ Confirmar',
      cancelButtonText: config.cancelButtonText || '✕ Cancelar',
      denyButtonText: config.denyButtonText || '🚫 Negar',
      customClass: {
       // ...this.getDefaultConfig().customClass,
        confirmButton: 'modern-swal-btn modern-swal-btn-confirm',
        cancelButton: 'modern-swal-btn modern-swal-btn-cancel',
        denyButton: 'modern-swal-btn modern-swal-btn-deny'
      }
    });
  }

  /**
   * Mensagem simples com apenas botão de confirmação
   */
  static async message(title: string, text?: string, icon: SweetAlertIcon = 'info'): Promise<SweetAlertResult> {
    return await Swal.fire({
      ...this.getDefaultConfig(),
      title,
      text,
      icon,
      confirmButtonText: '✓ OK',
      showCancelButton: false,
      customClass: {
       // ...this.getDefaultConfig().customClass,
        confirmButton: 'modern-swal-btn modern-swal-btn-confirm'
      }
    });
  }

  /**
   * Notificação sem botões - fecha automaticamente
   */
  static async notification(title: string, text?: string, icon: SweetAlertIcon = 'success', timer: number = 2000): Promise<SweetAlertResult> {
    return await Swal.fire({
      ...this.getDefaultConfig(),
      title,
      text,
      icon,
      timer,
      timerProgressBar: true,
      showConfirmButton: false,
      showCancelButton: false,
      allowOutsideClick: false,
      allowEscapeKey: false,
      customClass: {
       // ...this.getDefaultConfig().customClass,
        popup: 'modern-swal-popup notification-popup'
      }
    });
  }
}
