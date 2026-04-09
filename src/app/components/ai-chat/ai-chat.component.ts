import { Component, OnInit, OnDestroy, ViewChild, ElementRef, AfterViewChecked } from '@angular/core';
import { Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';
import { GeminiChatService, ChatMessage, ChatSession } from '../../shared/services/gemini-chat.service';
import { SwalService } from '../../shared/services/swal.service';

@Component({
  selector: 'app-ai-chat',
  templateUrl: './ai-chat.component.html',
  styleUrls: ['./ai-chat.component.scss']
})
export class AiChatComponent implements OnInit, OnDestroy, AfterViewChecked {
  @ViewChild('messagesContainer') messagesContainer!: ElementRef;
  @ViewChild('messageInput') messageInput!: ElementRef;

  currentSession: ChatSession | null = null;
  chatHistory: ChatSession[] = [];
  newMessage = '';
  isLoading = false;
  isChatOpen = false;
  suggestedQuestions: string[] = [];

  private destroy$ = new Subject<void>();
  private shouldScrollToBottom = false;

  constructor(
    private geminiService: GeminiChatService
  ) {}

  ngOnInit(): void {
    this.loadSubscriptions();
    this.loadSuggestedQuestions();
  }

  ngAfterViewChecked(): void {
    if (this.shouldScrollToBottom) {
      this.scrollToBottom();
      this.shouldScrollToBottom = false;
    }
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  private loadSubscriptions(): void {
    // Observa sessão atual
    this.geminiService.currentSession$
      .pipe(takeUntil(this.destroy$))
      .subscribe(session => {
        this.currentSession = session;
        if (session) {
          this.shouldScrollToBottom = true;
        }
      });

    // Observa histórico
    this.geminiService.chatHistory$
      .pipe(takeUntil(this.destroy$))
      .subscribe(history => {
        this.chatHistory = history;
      });
  }

  private loadSuggestedQuestions(): void {
    this.suggestedQuestions = this.geminiService.getSuggestedQuestions();
  }

  /**
   * Alterna visibilidade do chat
   */
  toggleChat(): void {
    this.isChatOpen = !this.isChatOpen;
    if (this.isChatOpen && !this.currentSession) {
      this.startNewChat();
    }
  }

  /**
   * Inicia novo chat
   */
  startNewChat(): void {
    const session = this.geminiService.startNewSession();
    this.shouldScrollToBottom = true;
  }

  /**
   * Carrega sessão existente
   */
  loadSession(sessionId: string): void {
    this.geminiService.loadSession(sessionId);
    this.shouldScrollToBottom = true;
  }

  /**
   * Envia mensagem
   */
  async sendMessage(message?: string): Promise<void> {
    const messageToSend = message || this.newMessage.trim();

    if (!messageToSend || this.isLoading) return;

    this.isLoading = true;
    this.newMessage = '';
    this.shouldScrollToBottom = true;

    try {
      await this.geminiService.sendMessage(messageToSend).toPromise();
    } catch (error) {
      console.error('Erro ao enviar mensagem:', error);
      await SwalService.error(
        'Erro de Comunicação',
        'Não foi possível enviar a mensagem. Verifique sua conexão e tente novamente.'
      );
    } finally {
      this.isLoading = false;
      this.shouldScrollToBottom = true;
    }
  }

  /**
   * Usa pergunta sugerida
   */
  useSuggestedQuestion(question: string): void {
    this.newMessage = question;
    this.sendMessage();
  }

  /**
   * Exclui sessão
   */
  async deleteSession(sessionId: string): Promise<void> {
    const result = await SwalService.confirmDelete('esta conversa');

    if (result.isConfirmed) {
      this.geminiService.deleteSession(sessionId);
      await SwalService.success('Conversa Excluída', 'A conversa foi excluída com sucesso.');
    }
  }

  /**
   * Exporta sessão
   */
  async exportSession(sessionId: string): Promise<void> {
    const exportText = this.geminiService.exportSession(sessionId);

    if (exportText) {
      // Cria arquivo para download
      const blob = new Blob([exportText], { type: 'text/plain;charset=utf-8' });
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `chat-hotelai-${new Date().toISOString().split('T')[0]}.txt`;
      link.click();
      window.URL.revokeObjectURL(url);

      await SwalService.success('Exportação Concluída', 'A conversa foi exportada com sucesso.');
    }
  }

  /**
   * Limpa todo histórico
   */
  async clearAllHistory(): Promise<void> {
    const result = await SwalService.confirm(
      'Limpar Todo Histórico',
      'Esta ação irá excluir todas as conversas salvas. Deseja continuar?',
      'Sim, limpar tudo',
      'Cancelar'
    );

    if (result.isConfirmed) {
      this.geminiService.clearAllHistory();
      await SwalService.success('Histórico Limpo', 'Todas as conversas foram excluídas.');
    }
  }

  /**
   * Rola para o final das mensagens
   */
  private scrollToBottom(): void {
    try {
      if (this.messagesContainer) {
        const element = this.messagesContainer.nativeElement;
        element.scrollTop = element.scrollHeight;
      }
    } catch (err) {
      console.error('Erro ao rolar para o final:', err);
    }
  }

  /**
   * Manipula tecla Enter no input
   */
  onKeyPress(event: KeyboardEvent): void {
    if (event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault();
      this.sendMessage();
    }
  }

  /**
   * Formata timestamp da mensagem
   */
  formatMessageTime(timestamp: Date): string {
    return new Date(timestamp).toLocaleTimeString('pt-BR', {
      hour: '2-digit',
      minute: '2-digit'
    });
  }

  /**
   * Formata data da sessão
   */
  formatSessionDate(date: Date): string {
    return new Date(date).toLocaleDateString('pt-BR', {
      day: '2-digit',
      month: '2-digit',
      hour: '2-digit',
      minute: '2-digit'
    });
  }

  /**
   * Copia mensagem para clipboard
   */
  async copyMessage(message: ChatMessage): Promise<void> {
    try {
      await navigator.clipboard.writeText(message.content);
      await SwalService.success('Copiado!', 'Mensagem copiada para a área de transferência.');
    } catch (error) {
      console.error('Erro ao copiar:', error);
    }
  }

  /**
   * Reenviar mensagem (para casos de erro)
   */
  retryMessage(message: ChatMessage): void {
    if (message.role === 'user') {
      this.sendMessage(message.content);
    }
  }

  /**
   * Verifica se deve mostrar avatar
   */
  shouldShowAvatar(message: ChatMessage, index: number): boolean {
    if (!this.currentSession || index === 0) return true;

    const previousMessage = this.currentSession.messages[index - 1];
    return !previousMessage || previousMessage.role !== message.role;
  }

  /**
   * Obtém classe CSS para mensagem
   */
  getMessageClass(message: ChatMessage): string {
    const baseClasses = ['message'];

    if (message.role === 'user') {
      baseClasses.push('user-message');
    } else {
      baseClasses.push('assistant-message');
    }

    if (message.type === 'error') {
      baseClasses.push('error-message');
    }

    return baseClasses.join(' ');
  }

  /**
   * Atualiza contexto do sistema baseado na rota atual
   */
  updateContextFromRoute(route: string): void {
    let module = 'dashboard';

    if (route.includes('checkin')) module = 'checkin';
    else if (route.includes('pagamento')) module = 'pagamentos';
    else if (route.includes('quarto')) module = 'quartos';
    else if (route.includes('relatorio')) module = 'relatorios';
    else if (route.includes('caixa')) module = 'caixa';

    this.geminiService.updateSystemContext({ currentModule: module });
    this.loadSuggestedQuestions();
  }
}
