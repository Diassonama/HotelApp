# 🤖 AI Assistant - Gemini Chatbot

## Configuração da API Gemini

Para usar o AI Assistant, você precisa configurar uma chave da API do Google Gemini:

1. **Obter a chave da API:**
   - Acesse [Google AI Studio](https://makersuite.google.com/app/apikey)
   - Faça login com sua conta Google
   - Crie uma nova chave API ou use uma existente

2. **Configurar no projeto:**
   - Abra o arquivo: `src/environments/environment.ts`
   - Substitua `'SUA_GEMINI_API_KEY_AQUI'` pela sua chave real
   ```typescript
   GEMINI_API_KEY: 'sua-chave-api-real-aqui'
   ```

3. **Para produção:**
   - Configure também no arquivo `src/environments/environment.prod.ts`

## Funcionalidades do AI Assistant

### 🎯 Recursos Principais
- **Chat Inteligente**: Assistente especializado em gestão hoteleira
- **Contexto Dinâmico**: Compreende o módulo atual do sistema
- **Sugestões Personalizadas**: Perguntas baseadas no papel do usuário
- **Formatação Avançada**: Suporte a Markdown nas respostas
- **Histórico de Sessão**: Memória da conversa atual
- **Exportação**: Salvar conversas em arquivo

### 🖱️ Como Usar

#### Acessar o Chat
1. **Botão Flutuante**: Clique no ícone de chat no canto inferior direito
2. **Via Código**: Chame `this.openAIAssistant()` em qualquer componente que estenda `BasePage`

#### Interagir com o Assistant
- Digite suas perguntas na caixa de texto
- Use as sugestões pré-definidas
- O assistente compreende contexto sobre:
  - Reservas e check-ins
  - Gestão de quartos
  - Faturação e pagamentos
  - Relatórios e análises
  - Configurações do sistema

#### Comandos Especiais
- **"ajuda"**: Lista todos os recursos disponíveis
- **"exportar"**: Salva a conversa atual
- **"limpar"**: Remove o histórico da sessão

### 🎨 Personalização do SweetAlert

O sistema agora inclui alertas modernos e responsivos:

```typescript
// Mensagens de sucesso
await this.showSuccessMessage('Operação realizada!', 'Dados salvos com sucesso.');

// Mensagens de erro  
await this.showErrorMessage('Erro!', 'Não foi possível salvar os dados.');

// Confirmações
const result = await this.showConfirmMessage('Confirmar?', 'Deseja continuar?');
if (result.isConfirmed) {
  // Executar ação
}

// Loading
this.showLoadingView();
// ... operação
this.dismissLoadingView();
```

### 🏗️ Arquitetura Técnica

#### Componentes Criados
- `AiChatComponent`: Interface do chat
- `GeminiChatService`: Integração com API Gemini
- `SwalService`: Alertas modernos
- `MarkedPipe`: Processamento de Markdown

#### Integração com BasePage
```typescript
// Atualizar contexto do AI
this.updateAIContext('reservas', { cliente: 'João Silva' });

// Abrir chat com pergunta específica
this.openAIAssistant('Como fazer check-in?');
```

## 🛠️ Resolução de Problemas

### Erro de API Key
- Verifique se a chave está configurada corretamente
- Confirme se a chave tem permissões necessárias
- Teste a chave no Google AI Studio

### Chat não aparece
- Verifique se o `AiChatModule` está importado no `AppModule`
- Confirme se o componente está incluído no `app.component.html`

### Erro de compilação
- Execute `npm install` para instalar dependências
- Use `npm run build` para verificar erros
- Verifique a versão do Angular (12.x)

## 🚀 Desenvolvimento

### Adicionar novos prompts do sistema
Edite o arquivo `src/app/shared/services/gemini-chat.service.ts`:

```typescript
private getSystemPrompt(context?: any): string {
  // Adicionar novos contextos específicos
}
```

### Personalizar interface do chat
Modifique os arquivos:
- `src/app/shared/components/ai-chat/ai-chat.component.scss`
- `src/app/shared/components/ai-chat/ai-chat.component.html`

### Adicionar novas funcionalidades
Estenda o `GeminiChatService` ou `AiChatComponent` conforme necessário.

## 📋 Lista de Verificação

- [ ] ✅ Chave da API Gemini configurada
- [ ] ✅ Aplicação compilando sem erros  
- [ ] ✅ Servidor de desenvolvimento rodando
- [ ] ✅ Chat flutuante visível na interface
- [ ] ✅ Respostas do assistente funcionando
- [ ] ✅ SweetAlert com novo design
- [ ] ✅ Exportação de conversas

---

**Desenvolvido para:** Sistema de Gestão Hoteleira  
**Tecnologia:** Angular 12 + Google Gemini AI  
**Versão:** 1.0.0  
