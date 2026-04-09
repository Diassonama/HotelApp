# 💬 Sistema de Mensagens - Hotel Management

## 📋 Visão Geral

Sistema completo de mensagens internas para comunicação entre usuários do sistema de gestão hoteleira. Permite troca de mensagens em tempo real, notificações automáticas e gestão de conversas.

## ✨ Funcionalidades

### 🎯 Principais Features

- **Mensagens em Tempo Real**: Comunicação instantânea entre usuários
- **Notificações Automáticas**: Alertas visuais quando há novas mensagens
- **Interface Intuitiva**: Design moderno e responsivo
- **Gestão de Conversas**: Organização automática de conversas por usuário
- **Status Online**: Indicação visual de usuários online/offline
- **Busca de Usuários**: Localização rápida de colaboradores
- **Histórico de Mensagens**: Preservação completa do histórico
- **Badges de Não Lidas**: Contadores visuais para mensagens não lidas

### 🔧 Funcionalidades Técnicas

- **Arquitetura Modular**: Componentes independentes e reutilizáveis
- **Service Pattern**: Separação de lógica de negócio
- **Mock Service**: Dados de demonstração para desenvolvimento
- **Responsivo**: Adaptação automática para mobile e desktop
- **Angular Material**: UI consistente com Material Design
- **TypeScript**: Tipagem forte e documentação inline

## 🏗️ Arquitetura

### 📁 Estrutura de Arquivos

```
src/app/
├── models/
│   └── message.model.ts          # Interfaces e tipos
├── services/
│   ├── message.service.ts        # Serviço principal
│   └── mock-message.service.ts   # Dados mock para desenvolvimento
├── pages/
│   └── messages/
│       ├── messages.component.ts     # Componente principal
│       ├── messages.component.html   # Template
│       ├── messages.component.scss   # Estilos
│       └── messages.module.ts        # Módulo lazy-loaded
└── components/
    └── message-notification/
        ├── message-notification.component.ts    # Notificação header
        ├── message-notification.component.html  # Template
        └── message-notification.component.scss  # Estilos
```

### 🔄 Fluxo de Dados

1. **Inicialização**: MessageService inicia polling ou conecta mock
2. **Observáveis**: Estados reativos para conversas, notificações
3. **Componentes**: Subscription aos observáveis para atualizações
4. **Ações**: Envio de mensagens atualiza estado global
5. **Notificações**: Exibição automática de novas mensagens

## 🚀 Como Usar

### 👤 Para Usuários

1. **Acessar Mensagens**:
   - Clique no ícone de chat no header ou menu lateral
   - Navegue para `/messages` diretamente

2. **Enviar Mensagem**:
   - Clique em "Nova Mensagem"
   - Selecione o destinatário
   - Digite a mensagem e pressione Enter ou clique em enviar

3. **Visualizar Conversas**:
   - Lista automática de conversas no sidebar
   - Clique em qualquer conversa para visualizar mensagens
   - Mensagens não lidas destacadas em amarelo

4. **Notificações**:
   - Badge vermelho indica mensagens não lidas
   - Popup de notificação no header
   - Contadores em tempo real

### 👨‍💻 Para Desenvolvedores

#### 🔧 Configuração

1. **Importar Módulo**:
```typescript
// No app-routing.module.ts
{
  path: 'messages',
  loadChildren: () => import('./pages/messages/messages.module').then(m => m.MessagesModule)
}
```

2. **Adicionar ao Header**:
```html
<!-- No header.component.html -->
<app-message-notification></app-message-notification>
```

3. **Adicionar ao Menu**:
```html
<!-- No nav.component.html -->
<a routerLink="/messages" mat-button>
  <mat-icon>chat</mat-icon>
  <span>Mensagens</span>
</a>
```

#### 🎮 Mock vs API Real

O sistema usa automaticamente dados mock em desenvolvimento:

```typescript
// environment.ts
export const environment = {
  isDevelopment: true  // Ativa mock service
};
```

**Para integrar API real**:

1. Configurar `isDevelopment: false`
2. Implementar endpoints no backend:
   - `GET /api/messages/conversations`
   - `GET /api/messages/conversations/{id}/messages`
   - `POST /api/messages/send`
   - `PUT /api/messages/conversations/{id}/read`
   - `GET /api/users`
   - `GET /api/users/search`

#### 🔌 Integração com Backend

**Endpoints Necessários**:

```typescript
// Conversas do usuário
GET /api/messages/conversations
Response: Conversation[]

// Mensagens de conversa
GET /api/messages/conversations/{id}/messages?page=1
Response: Message[]

// Enviar mensagem
POST /api/messages/send
Body: { receiverId: number, content: string, messageType: 'text' }
Response: Message

// Marcar como lida
PUT /api/messages/conversations/{id}/read
Response: success

// Usuários do sistema
GET /api/users
Response: User[]

// Buscar usuários
GET /api/users/search?q=query
Response: User[]
```

## 🎨 Customização

### 🎭 Temas e Estilos

```scss
// Personalizar cores principais
.messages-app {
  --primary-color: #3498db;
  --secondary-color: #2980b9;
  --success-color: #27ae60;
  --warning-color: #f39c12;
  --danger-color: #e74c3c;
}
```

### ⚙️ Configurações

```typescript
// message.service.ts
const CONFIG = {
  POLLING_INTERVAL: 10000,    // 10 segundos
  MAX_RETRIES: 3,             // Tentativas de reconexão
  MESSAGE_PAGE_SIZE: 50,      // Mensagens por página
  NOTIFICATION_TIMEOUT: 5000  // Timeout de notificações
};
```

## 📱 Responsividade

- **Desktop**: Layout em duas colunas (conversas + chat)
- **Tablet**: Menu lateral colapsável
- **Mobile**: Navegação em tela cheia com slides

## 🔒 Segurança

- **Autenticação**: Integrado com AuthGuard
- **Autorização**: Verificação de roles por rota
- **Sanitização**: Limpeza automática de conteúdo HTML
- **Rate Limiting**: Controle de spam (implementar no backend)

## 🚀 Performance

- **Lazy Loading**: Módulo carregado sob demanda
- **Virtual Scrolling**: Lista de mensagens otimizada
- **Debounce**: Busca de usuários com delay
- **Caching**: Conversas mantidas em cache local

## 🧪 Dados de Teste

O sistema inclui dados mock realistas:

- **5 Usuários**: Diferentes roles (Admin, Recepcionista, Gerente, etc.)
- **Conversas Ativas**: Mensagens recentes entre usuários
- **Status Online**: Simulação de usuários online/offline
- **Notificações**: Mensagens não lidas para demonstração

## 📈 Próximos Passos

### 🔮 Funcionalidades Futuras

- [ ] **Anexos**: Suporte para imagens e arquivos
- [ ] **Grupos**: Conversas em grupo
- [ ] **Mensagens de Voz**: Gravação e reprodução
- [ ] **Videochamadas**: Integração com WebRTC
- [ ] **Emoji**: Picker de emojis e reações
- [ ] **Mensagens Temporárias**: Auto-destruição
- [ ] **Tradução**: Mensagens multilíngues
- [ ] **Bot Integration**: Chatbots automáticos

### 🔧 Melhorias Técnicas

- [ ] **WebSocket**: Comunicação real-time
- [ ] **PWA**: Notificações push offline
- [ ] **Elasticsearch**: Busca avançada de mensagens
- [ ] **Redis**: Cache distribuído
- [ ] **Monitoring**: Métricas de uso e performance

## 🆘 Suporte

Para dúvidas, problemas ou sugestões:

1. **Documentação**: Consulte os comentários no código
2. **Debug**: Ative `environment.debug = true`
3. **Logs**: Console do navegador para diagnósticos
4. **Issues**: Reporte bugs via sistema de tickets

---

## 📄 Licença

Sistema proprietário - Hotel Management System © 2025

**Desenvolvido por**: Hotel System Team  
**Versão**: 1.0.0  
**Data**: Janeiro 2025  
**Tecnologias**: Angular 15+, TypeScript, Angular Material
