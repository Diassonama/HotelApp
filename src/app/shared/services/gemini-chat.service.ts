import { Injectable } from '@angular/core';
import { GoogleGenerativeAI, GenerativeModel } from '@google/generative-ai';
import { BehaviorSubject, Observable, from } from 'rxjs';
import { map, catchError } from 'rxjs/operators';
import { environment } from '../../../environments/environment';

export interface ChatMessage {
  id: string;
  content: string;
  role: 'user' | 'assistant';
  timestamp: Date;
  type?: 'text' | 'code' | 'error';
  metadata?: any;
}

export interface ChatSession {
  id: string;
  title: string;
  messages: ChatMessage[];
  createdAt: Date;
  updatedAt: Date;
}

export interface SystemContext {
  userRole: string;
  currentModule: string;
  systemData?: any;
}

@Injectable({
  providedIn: 'root'
})
export class GeminiChatService {
  private genAI: GoogleGenerativeAI;
  private model: GenerativeModel;
  private currentSession = new BehaviorSubject<ChatSession | null>(null);
  private chatHistory = new BehaviorSubject<ChatSession[]>([]);
  private systemContext = new BehaviorSubject<SystemContext>({
    userRole: 'tecnico',
    currentModule: 'dashboard'
  });

  // Contexto específico do sistema hoteleiro
  private readonly SYSTEM_PROMPT = `
Você é um assistente especializado em sistemas de gestão hoteleira. Seu nome é "HotelAI Assistant",

CONTEXTO DO SISTEMA:
- Sistema de gestão completo para hotéis
- Módulos: Checkin/Checkout, Quartos, Hóspedes, Pagamentos, Relatórios, Caixa
- Tecnologias: Angular 12, TypeScript, Bootstrap, SweetAlert2
- Base de dados com tabelas: checkins, hospedagens, clientes, apartamentos, pagamentos, etc.

SUAS RESPONSABILIDADES:
1. Ajudar técnicos com problemas do sistema
2. Explicar funcionalidades e fluxos de trabalho
3. Sugerir soluções para bugs e melhorias
4. Fornecer código Angular/TypeScript quando necessário
5. Ajudar com consultas SQL e estrutura de dados
6. Orientar sobre melhores práticas de gestão hoteleira

DIRETRIZES:
- Seja preciso e técnico, mas acessível
- Forneça exemplos práticos quando possível
- Use terminologia hoteleira apropriada
- Sugira melhorias quando pertinente
- Mantenha respostas focadas e organizadas
- Use emojis apropriados para melhor comunicação

Sempre responda em português de portugal e mantenha um tom profissional mas amigável.
`;

  constructor() {
    this.initializeAI();
    this.loadChatHistory();
  }

  /**
   * Inicializa a AI com validação da chave
   */
  private initializeAI(): void {
    const API_KEY = environment.GEMINI_API_KEY;

    if (!API_KEY || API_KEY === 'COLE_SUA_CHAVE_GOOGLE_AI_STUDIO_AQUI' || API_KEY === 'SUA_GEMINI_API_KEY_AQUI') {
      console.warn('🚨 Chave da API Gemini não configurada. Acesse: https://makersuite.google.com/app/apikey');
      return;
    }

    try {
      this.genAI = new GoogleGenerativeAI(API_KEY);
      this.model = this.genAI.getGenerativeModel({
        model: "gemini-1.5-flash",
        generationConfig: {
          temperature: 0.7,
          topK: 40,
          topP: 0.9,
          maxOutputTokens: 2048,
        }
      });
    } catch (error) {
      console.error('❌ Erro ao inicializar Gemini AI:', error);
    }
  }

  /**
   * Envia uma mensagem para o Gemini AI
   */
  sendMessage(content: string, context?: any): Observable<ChatMessage> {
    // Verificar se o AI está inicializado
    if (!this.model || !this.genAI) {
      const errorMessage: ChatMessage = {
        id: this.generateId(),
        content: `❌ **AI Assistant não configurado**\n\n` +
                `Para usar o assistente, você precisa:\n\n` +
                `1. **Obter uma chave da API Google AI Studio:**\n` +
                `   - Acesse: https://makersuite.google.com/app/apikey\n` +
                `   - Faça login com sua conta Google\n` +
                `   - Crie uma nova API key\n\n` +
                `2. **Configurar no projeto:**\n` +
                `   - Abra: \`src/environments/environment.ts\`\n` +
                `   - Substitua \`COLE_SUA_CHAVE_GOOGLE_AI_STUDIO_AQUI\` pela sua chave\n\n` +
                `3. **Reiniciar o servidor:** \`npm start\``,
        role: 'assistant',
        timestamp: new Date(),
        type: 'error'
      };

      this.addMessageToCurrentSession(errorMessage);
      return from([errorMessage]);
    }

    const userMessage: ChatMessage = {
      id: this.generateId(),
      content,
      role: 'user',
      timestamp: new Date(),
      type: 'text'
    };

    this.addMessageToCurrentSession(userMessage);

    const prompt = this.buildPrompt(content, context);

    return from(this.model.generateContent(prompt)).pipe(
      map(result => {
        const response = result.response;
        const assistantMessage: ChatMessage = {
          id: this.generateId(),
          content: response.text(),
          role: 'assistant',
          timestamp: new Date(),
          type: 'text'
        };

        this.addMessageToCurrentSession(assistantMessage);
        return assistantMessage;
      }),
      catchError(error => {
        let errorContent = '';

        if (error.message.includes('API keys are not supported') || error.message.includes('CREDENTIALS_MISSING')) {
          errorContent = `🔑 **Problema com a chave da API**\n\n` +
                        `A chave que você está usando não é válida para o Google AI.\n\n` +
                        `**Como corrigir:**\n` +
                        `1. Acesse: https://makersuite.google.com/app/apikey\n` +
                        `2. Crie uma nova chave para "Generative AI"\n` +
                        `3. Copie a chave (formato: AIza...)\n` +
                        `4. Cole em \`environment.ts\` e reinicie o servidor\n\n` +
                        `⚠️ **Nota:** Use Google AI Studio, não Google Cloud Console`;
        } else if (error.message.includes('quotas') || error.message.includes('limit')) {
          errorContent = `📊 **Limite de API atingido**\n\n` +
                        `Você atingiu o limite de uso da API do Gemini.\n\n` +
                        `Aguarde alguns minutos ou verifique sua conta no Google AI Studio.`;
        } else {
          errorContent = `❌ **Erro de conexão**\n\n` +
                        `Detalhes: ${error.message}\n\n` +
                        `Verifique sua conexão com a internet e tente novamente.`;
        }

        const errorMessage: ChatMessage = {
          id: this.generateId(),
          content: errorContent,
          role: 'assistant',
          timestamp: new Date(),
          type: 'error'
        };

        this.addMessageToCurrentSession(errorMessage);
        return from([errorMessage]);
      })
    );
  }

  /**
   * Constrói o prompt com contexto do sistema
   */
  private buildPrompt(userMessage: string, context?: any): string {
    const systemCtx = this.systemContext.value;
    const currentSession = this.currentSession.value;

    let prompt = this.SYSTEM_PROMPT;

    // Adiciona contexto do usuário atual
    prompt += `\n\nCONTEXTO ATUAL:`;
    prompt += `\n- Usuário: ${systemCtx.userRole}`;
    prompt += `\n- Módulo atual: ${systemCtx.currentModule}`;

    if (context) {
      prompt += `\n- Dados contextuais: ${JSON.stringify(context, null, 2)}`;
    }

    // Adiciona histórico recente da conversa
    if (currentSession && currentSession.messages.length > 0) {
      prompt += `\n\nHISTÓRICO RECENTE:`;
      const recentMessages = currentSession.messages.slice(-6); // Últimas 6 mensagens
      recentMessages.forEach(msg => {
        prompt += `\n${msg.role === 'user' ? 'Usuário' : 'Assistente'}: ${msg.content}`;
      });
    }

    prompt += `\n\nPERGUNTA/SOLICITAÇÃO ATUAL: ${userMessage}`;

    return prompt;
  }

  /**
   * Inicia uma nova sessão de chat
   */
  startNewSession(title?: string): ChatSession {
    const session: ChatSession = {
      id: this.generateId(),
      title: title || `Chat ${new Date().toLocaleString('pt-BR')}`,
      messages: [],
      createdAt: new Date(),
      updatedAt: new Date()
    };

    this.currentSession.next(session);
    const history = this.chatHistory.value;
    history.unshift(session);
    this.chatHistory.next(history);
    this.saveChatHistory();

    return session;
  }

  /**
   * Carrega uma sessão existente
   */
  loadSession(sessionId: string): void {
    const sessions = this.chatHistory.value;
    const session = sessions.find(s => s.id === sessionId);
    if (session) {
      this.currentSession.next(session);
    }
  }

  /**
   * Adiciona mensagem à sessão atual
   */
  private addMessageToCurrentSession(message: ChatMessage): void {
    let session = this.currentSession.value;

    if (!session) {
      session = this.startNewSession();
    }

    session.messages.push(message);
    session.updatedAt = new Date();

    this.currentSession.next(session);
    this.updateSessionInHistory(session);
    this.saveChatHistory();
  }

  /**
   * Atualiza sessão no histórico
   */
  private updateSessionInHistory(updatedSession: ChatSession): void {
    const history = this.chatHistory.value;
    const index = history.findIndex(s => s.id === updatedSession.id);

    if (index !== -1) {
      history[index] = updatedSession;
      this.chatHistory.next(history);
    }
  }

  /**
   * Remove uma sessão
   */
  deleteSession(sessionId: string): void {
    const history = this.chatHistory.value;
    const filteredHistory = history.filter(s => s.id !== sessionId);
    this.chatHistory.next(filteredHistory);

    if (this.currentSession.value?.id === sessionId) {
      this.currentSession.next(null);
    }

    this.saveChatHistory();
  }

  /**
   * Atualiza contexto do sistema
   */
  updateSystemContext(context: Partial<SystemContext>): void {
    const current = this.systemContext.value;
    this.systemContext.next({ ...current, ...context });
  }

  /**
   * Obtém sugestões de perguntas baseadas no contexto atual
   */
  getSuggestedQuestions(): string[] {
    const context = this.systemContext.value;

    const baseQuestions = [
      'Como funciona o processo de check-in?',
      'Explique o fluxo de pagamentos',
      'Como gerar relatórios do sistema?',
      'Quais são os status possíveis de um quarto?',
      'Como resolver problemas de caixa?'
    ];

    const moduleSpecificQuestions: Record<string, string[]> = {
      'checkin': [
        'Como fazer um check-in múltiplo?',
        'Resolver erro no check-in',
        'Alterar datas de hospedagem'
      ],
      'pagamentos': [
        'Configurar tipos de pagamento',
        'Estornar um pagamento',
        'Relatório de inadimplência'
      ],
      'quartos': [
        'Gerenciar status dos quartos',
        'Manutenção de apartamentos',
        'Disponibilidade por período'
      ]
    };

    return [
      ...baseQuestions,
      ...(moduleSpecificQuestions[context.currentModule] || [])
    ];
  }

  /**
   * Salva histórico no localStorage
   */
  private saveChatHistory(): void {
    const history = this.chatHistory.value;
    localStorage.setItem('hotelai_chat_history', JSON.stringify(history));
  }

  /**
   * Carrega histórico do localStorage
   */
  private loadChatHistory(): void {
    const saved = localStorage.getItem('hotelai_chat_history');
    if (saved) {
      try {
        const history = JSON.parse(saved) as ChatSession[];
        this.chatHistory.next(history);
      } catch (error) {
        console.error('Erro ao carregar histórico do chat:', error);
      }
    }
  }

  /**
   * Gera ID único
   */
  private generateId(): string {
    return Date.now().toString(36) + Math.random().toString(36).substr(2);
  }

  // Observables públicos
  get currentSession$(): Observable<ChatSession | null> {
    return this.currentSession.asObservable();
  }

  get chatHistory$(): Observable<ChatSession[]> {
    return this.chatHistory.asObservable();
  }

  get systemContext$(): Observable<SystemContext> {
    return this.systemContext.asObservable();
  }

  /**
   * Limpa todo o histórico
   */
  clearAllHistory(): void {
    this.chatHistory.next([]);
    this.currentSession.next(null);
    localStorage.removeItem('hotelai_chat_history');
  }

  /**
   * Exporta sessão como texto
   */
  exportSession(sessionId: string): string {
    const sessions = this.chatHistory.value;
    const session = sessions.find(s => s.id === sessionId);

    if (!session) return '';

    let exportText = `=== ${session.title} ===\n`;
    exportText += `Criado em: ${session.createdAt.toLocaleString('pt-BR')}\n\n`;

    session.messages.forEach(msg => {
      const timestamp = msg.timestamp.toLocaleTimeString('pt-BR');
      const speaker = msg.role === 'user' ? 'Você' : 'HotelAI';
      exportText += `[${timestamp}] ${speaker}:\n${msg.content}\n\n`;
    });

    return exportText;
  }
}
