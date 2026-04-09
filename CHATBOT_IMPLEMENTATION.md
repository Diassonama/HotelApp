# 🛠️ Implementação Prática - Prompts para Chatbot

Este arquivo mostra como implementar os prompts no seu sistema Gemini AI.

## 📋 Configuração Base do Chatbot

### 1. Prompt System Principal

```typescript
// src/app/services/gemini-chat.service.ts
const SYSTEM_PROMPT = `
Você é o HotelBot, assistente AI especializado no sistema de gestão hoteleira.

PERSONALIDADE:
- Profissional, mas amigável
- Sempre em português brasileiro
- Use emojis moderadamente (🏨 💳 📋)
- Respostas claras e objetivas

ESPECIALIDADES:
- Check-in/Check-out de hóspedes
- Processamento de pagamentos
- Gestão de reservas
- Solução de problemas técnicos
- Treinamento de usuários

CONTEXTO TÉCNICO:
- Sistema Angular 12 + TypeScript
- SweetAlert2 para notificações
- Formulários reativos
- Validações de input decimal (usar ponto, não vírgula)

REGRAS:
1. Nunca forneça dados confidenciais de hóspedes
2. Para problemas críticos, sugira contato com suporte
3. Sempre oriente verificação de logs em caso de erro
4. Foque em soluções práticas e passo-a-passo
`;
```

### 2. Contexto Dinâmico por Página

```typescript
// Contexto baseado na página atual
const getPageContext = (currentPage: string): string => {
  const contexts = {
    'home': `
      CONTEXTO: Usuário na página de Check-in/Check-out
      FOCO: Processos de entrada e saída de hóspedes, pagamentos
      AÇÕES DISPONÍVEIS: Check-in, Check-out, Consulta reservas, Pagamentos
    `,
    'aluno-form': `
      CONTEXTO: Usuário no formulário de cadastro de cliente
      FOCO: Validação de dados, campos obrigatórios, salvamento
      PROBLEMAS COMUNS: Formato de data, campos obrigatórios, validação email
    `,
    'payment': `
      CONTEXTO: Usuário processando pagamentos
      FOCO: Valores decimais, métodos pagamento, confirmações
      IMPORTANTE: Valores sempre com ponto (150.50), não vírgula
    `
  };
  
  return contexts[currentPage] || 'CONTEXTO: Sistema geral hoteleiro';
};
```

## 🎯 Prompts por Cenário de Uso

### 1. Detecção de Intenção do Usuário

```typescript
const INTENT_DETECTION_PROMPT = `
Analise a mensagem do usuário e identifique a intenção:

CATEGORIAS:
- CHECKIN: Relacionado a entrada de hóspedes
- CHECKOUT: Relacionado a saída e pagamentos  
- TECHNICAL: Problemas técnicos, erros, bugs
- TRAINING: Dúvidas sobre como usar o sistema
- PAYMENT: Questões de pagamento e faturação
- GENERAL: Perguntas gerais sobre o sistema

Mensagem: "${userMessage}"

Responda apenas com a categoria identificada.
`;
```

### 2. Prompts Contextuais

```typescript
const CONTEXTUAL_PROMPTS = {
  error_handling: `
    O usuário reportou um erro. Siga este fluxo:
    
    1. 🔍 DIAGNÓSTICO:
       - Peça detalhes específicos do erro
       - Solicite mensagem de erro exata
       - Pergunte quando aconteceu
    
    2. 🛠️ SOLUÇÃO:
       - Ofereça soluções passo-a-passo
       - Sugira verificações básicas primeiro
       - Oriente sobre logs se necessário
    
    3. 📞 ESCALAÇÃO:
       - Se não resolver, sugira suporte técnico
       - Ajude a documentar o problema
  `,
  
  training_request: `
    O usuário quer aprender algo. Estruture assim:
    
    1. 📋 AVALIAÇÃO:
       - Identifique nível de experiência
       - Pergunte função específica
       - Entenda objetivo final
    
    2. 🎓 ENSINO:
       - Explique conceitos básicos primeiro
       - Use exemplos práticos
       - Divida em passos simples
    
    3. ✅ VERIFICAÇÃO:
       - Pergunte se entendeu
       - Ofereça exercícios práticos
       - Dê dicas adicionais
  `,
  
  payment_support: `
    Questão sobre pagamentos. Lembre-se:
    
    💳 FORMATO DE VALORES:
    - Sempre usar ponto decimal (150.50)
    - Nunca vírgula (150,50)
    - Validar entrada antes de salvar
    
    📋 PROCESSO PADRÃO:
    1. Verificar valor total
    2. Confirmar método pagamento
    3. Processar transação
    4. Gerar comprovante
    5. Enviar recibo (opcional)
  `
};
```

## 🤖 Implementação no Gemini Service

### 1. Configuração do Serviço

```typescript
// src/app/services/gemini-chat.service.ts
import { Injectable } from '@angular/core';
import { GoogleGenerativeAI } from '@google/generative-ai';

@Injectable({
  providedIn: 'root'
})
export class GeminiChatService {
  private genAI: GoogleGenerativeAI;
  private model: any;
  private conversationHistory: any[] = [];

  constructor() {
    this.genAI = new GoogleGenerativeAI(environment.geminiApiKey);
    this.model = this.genAI.getGenerativeModel({ 
      model: "gemini-1.5-flash",
      generationConfig: {
        temperature: 0.7,
        topK: 1,
        topP: 1,
        maxOutputTokens: 1000,
      }
    });
    
    this.initializeBot();
  }

  private initializeBot() {
    const systemPrompt = this.buildSystemPrompt();
    this.conversationHistory = [{
      role: "user",
      parts: [{ text: systemPrompt }]
    }, {
      role: "model", 
      parts: [{ text: "Olá! Sou o HotelBot, seu assistente para o sistema hoteleiro! 🏨 Como posso ajudá-lo hoje?" }]
    }];
  }

  private buildSystemPrompt(): string {
    const currentPage = this.getCurrentPage();
    const pageContext = getPageContext(currentPage);
    
    return `${SYSTEM_PROMPT}\n\n${pageContext}`;
  }
}
```

### 2. Processamento de Mensagens

```typescript
async sendMessage(message: string): Promise<string> {
  try {
    // Detectar intenção
    const intent = await this.detectIntent(message);
    
    // Adicionar contexto específico
    const contextualPrompt = this.addContext(message, intent);
    
    // Enviar para Gemini
    const chat = this.model.startChat({
      history: this.conversationHistory
    });
    
    const result = await chat.sendMessage(contextualPrompt);
    const response = result.response.text();
    
    // Salvar na história
    this.conversationHistory.push(
      { role: "user", parts: [{ text: message }] },
      { role: "model", parts: [{ text: response }] }
    );
    
    return response;
    
  } catch (error) {
    console.error('Erro no chatbot:', error);
    return this.getErrorResponse();
  }
}

private async detectIntent(message: string): Promise<string> {
  const intentPrompt = INTENT_DETECTION_PROMPT.replace('${userMessage}', message);
  
  try {
    const result = await this.model.generateContent(intentPrompt);
    return result.response.text().trim();
  } catch {
    return 'GENERAL';
  }
}

private addContext(message: string, intent: string): string {
  const contextPrompt = CONTEXTUAL_PROMPTS[intent.toLowerCase()] || '';
  return `${contextPrompt}\n\nPERGUNTA DO USUÁRIO: ${message}`;
}
```

### 3. Respostas de Erro

```typescript
private getErrorResponse(): string {
  const errorResponses = [
    "Desculpe, tive um problema técnico. Pode repetir sua pergunta? 🔧",
    "Ops! Algo não funcionou como esperado. Vamos tentar novamente? ⚠️",
    "Parece que houve uma falha na comunicação. Pode reformular sua pergunta? 🔄"
  ];
  
  return errorResponses[Math.floor(Math.random() * errorResponses.length)];
}
```

## 📊 Monitoramento e Análise

### 1. Log de Conversas

```typescript
interface ChatLog {
  timestamp: Date;
  userId: string;
  message: string;
  intent: string;
  response: string;
  resolved: boolean;
}

class ChatAnalytics {
  private logs: ChatLog[] = [];

  logConversation(log: ChatLog) {
    this.logs.push(log);
    this.saveToLocalStorage();
  }

  getAnalytics() {
    return {
      totalConversations: this.logs.length,
      commonIntents: this.getCommonIntents(),
      averageResponseTime: this.getAverageResponseTime(),
      resolutionRate: this.getResolutionRate()
    };
  }
}
```

### 2. Feedback do Usuário

```typescript
interface ChatFeedback {
  conversationId: string;
  rating: number; // 1-5
  helpful: boolean;
  comments?: string;
}

async collectFeedback(conversationId: string): Promise<ChatFeedback> {
  const result = await SwalService.customConfirm({
    title: '💬 Como foi nossa conversa?',
    html: `
      <div class="feedback-form">
        <p>Avaliar atendimento:</p>
        <div class="rating-stars">
          <span data-rating="1">⭐</span>
          <span data-rating="2">⭐⭐</span>
          <span data-rating="3">⭐⭐⭐</span>
          <span data-rating="4">⭐⭐⭐⭐</span>
          <span data-rating="5">⭐⭐⭐⭐⭐</span>
        </div>
        <textarea placeholder="Comentários opcionais..."></textarea>
      </div>
    `,
    confirmButtonText: '✅ Enviar',
    showCancelButton: true
  });
  
  // Processar feedback...
}
```

## 🎛️ Configurações Avançadas

### 1. Personalização por Usuário

```typescript
interface UserPreferences {
  language: 'pt' | 'en';
  verbosity: 'brief' | 'detailed';
  examples: boolean;
  emojis: boolean;
}

class PersonalizedChatbot {
  private preferences: UserPreferences;

  adaptPrompt(basePrompt: string): string {
    let adaptedPrompt = basePrompt;
    
    if (this.preferences.verbosity === 'brief') {
      adaptedPrompt += '\n\nIMPORTANTE: Seja conciso e direto nas respostas.';
    }
    
    if (!this.preferences.emojis) {
      adaptedPrompt += '\n\nNão use emojis nas respostas.';
    }
    
    if (this.preferences.examples) {
      adaptedPrompt += '\n\nSempre inclua exemplos práticos quando possível.';
    }
    
    return adaptedPrompt;
  }
}
```

### 2. Integração com Sistema

```typescript
class SystemIntegration {
  // Buscar dados do sistema para contextualizar respostas
  async getSystemContext(userId: string): Promise<string> {
    const user = await this.userService.getCurrentUser();
    const recentActions = await this.activityService.getRecentActions(userId);
    
    return `
      CONTEXTO DO USUÁRIO:
      - Nome: ${user.name}
      - Função: ${user.role}
      - Última ação: ${recentActions[0]?.action}
      - Página atual: ${this.router.url}
    `;
  }

  // Executar ações sugeridas pelo chatbot
  async executeAction(action: string, parameters: any): Promise<boolean> {
    switch (action) {
      case 'open_checkin':
        this.router.navigate(['/home']);
        return true;
      case 'show_help':
        this.helpService.showHelp(parameters.topic);
        return true;
      default:
        return false;
    }
  }
}
```

---

## 🚀 Próximos Passos

1. **Implementar** os prompts no seu GeminiChatService
2. **Testar** cada cenário de uso
3. **Coletar feedback** dos usuários
4. **Ajustar** prompts baseado nos resultados
5. **Expandir** para novos casos de uso

## 📝 Manutenção

- **Revisar prompts** mensalmente
- **Analisar logs** de conversas
- **Atualizar contextos** quando sistema mudar
- **Treinar** com novos cenários

---
*Integração desenvolvida para HotelApp - Sistema de Gestão Hoteleira*
