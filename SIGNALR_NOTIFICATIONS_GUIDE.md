# 🚀 Componente SignalR para Notificações do Hotel

Este componente fornece notificações em tempo real para todas as operações do hotel usando SignalR.

## 📋 Funcionalidades

### ✅ **Notificações em Tempo Real:**
- **Check-in/Check-out** em apartamentos
- **Pagamentos** recebidos
- **Reservas** criadas/atualizadas
- **Status de limpeza** atualizado
- **Manutenções** programadas
- **Notificações do sistema**

### 🎨 **Interface Visual:**
- **Botão flutuante** com badge de notificações não lidas
- **Painel deslizante** com tabs organizadas
- **Animações suaves** e design responsivo
- **Cores por categoria** de notificação
- **Som personalizado** (opcional)

## 🔧 Instalação e Configuração

### 1. **Instalar Dependências:**
```bash
npm install @microsoft/signalr --legacy-peer-deps
```

### 2. **Importar no App Module:**
```typescript
import { HotelNotificationsModule } from './components/hotel-notifications/hotel-notifications.module';
import { SignalRService } from './core/services/signalr.service';

@NgModule({
  imports: [
    // ... outros módulos
    HotelNotificationsModule
  ],
  providers: [
    SignalRService
  ]
})
export class AppModule { }
```

### 3. **Adicionar no Template Principal:**
```html
<!-- app.component.html -->
<div class="app-container">
  <router-outlet></router-outlet>
  
  <!-- Componente de notificações -->
  <app-hotel-notifications></app-hotel-notifications>
</div>
```

### 4. **Configurar Environment:**
```typescript
// environment.ts
export const environment = {
  production: false,
  API_URL_BASE: 'http://localhost:5055', // Sua API
  // ... outras configurações
};
```

## 🔧 Backend - Configuração do SignalR Hub

### 1. **Instalar SignalR no .NET:**
```bash
dotnet add package Microsoft.AspNetCore.SignalR
```

### 2. **Criar o Hub:**
```csharp
// HotelHub.cs
using Microsoft.AspNetCore.SignalR;

public class HotelHub : Hub
{
    public async Task JoinHotelGroup(string hotelId)
    {
        await Groups.AddToGroupAsync(Context.ConnectionId, $"Hotel_{hotelId}");
    }

    public async Task LeaveHotelGroup(string hotelId)
    {
        await Groups.RemoveFromGroupAsync(Context.ConnectionId, $"Hotel_{hotelId}");
    }

    public async Task SendNotificationToUsers(object notification)
    {
        await Clients.Group("Hotel_PRINCIPAL").SendAsync("NotificacaoSistema", notification);
    }

    public async Task NotifyApartamentoUpdate(object notification)
    {
        await Clients.Group("Hotel_PRINCIPAL").SendAsync("ApartamentoAtualizado", notification);
    }
}
```

### 3. **Configurar Startup.cs:**
```csharp
// Startup.cs
public void ConfigureServices(IServiceCollection services)
{
    services.AddSignalR();
    // ... outros serviços
}

public void Configure(IApplicationBuilder app, IWebHostEnvironment env)
{
    // ... outras configurações
    
    app.UseRouting();
    app.UseEndpoints(endpoints =>
    {
        endpoints.MapHub<HotelHub>("/hotelHub");
        // ... outros endpoints
    });
}
```

### 4. **Enviar Notificações nos Controllers:**
```csharp
// CheckinController.cs
[ApiController]
public class CheckinController : ControllerBase
{
    private readonly IHubContext<HotelHub> _hubContext;

    public CheckinController(IHubContext<HotelHub> hubContext)
    {
        _hubContext = hubContext;
    }

    [HttpPost("checkin")]
    public async Task<IActionResult> RealizarCheckin(CheckinDto dto)
    {
        // Lógica do check-in...

        // Notificar via SignalR
        await _hubContext.Clients.Group("Hotel_PRINCIPAL")
            .SendAsync("CheckinRealizado", new {
                id = checkin.Id,
                apartamentoId = checkin.ApartamentoId,
                apartamentoCodigo = checkin.Apartamento.Codigo,
                hospede = checkin.Hospede.Nome,
                valor = checkin.ValorDiaria,
                dataCheckin = checkin.DataCheckin,
                usuario = User.Identity.Name
            });

        return Ok();
    }
}
```

## 📡 Eventos Disponíveis

### **Apartamento:**
- `CheckinRealizado` - Quando check-in é feito
- `CheckoutRealizado` - Quando check-out é feito
- `PagamentoRecebido` - Quando pagamento é processado
- `ReservaAtualizada` - Quando reserva é criada/modificada
- `StatusLimpezaAtualizado` - Quando status de limpeza muda

### **Sistema:**
- `NotificacaoSistema` - Notificações gerais do sistema
- `NotificacaoUsuario` - Notificações específicas do usuário
- `ApartamentoAtualizado` - Atualização geral de apartamento

## 🎵 Som de Notificação

Adicione arquivos de som em `src/assets/sounds/`:
- `notification.mp3`
- `notification.wav`

## 📱 Responsividade

O componente é totalmente responsivo e se adapta a:
- **Desktop** - Painel lateral completo
- **Tablet** - Painel ajustado
- **Mobile** - Painel fullscreen

## 🔧 Personalização

### **Cores por Tipo:**
```scss
.notification-success { border-left-color: #28a745; } // Check-in
.notification-info { border-left-color: #17a2b8; }    // Check-out
.notification-warning { border-left-color: #ffc107; }  // Limpeza
.notification-danger { border-left-color: #dc3545; }   // Manutenção
```

### **Configurações:**
- **maxNotifications**: Máximo de notificações exibidas
- **soundEnabled**: Ativar/desativar sons
- **itemsPerPage**: Itens por página (se implementar paginação)

## 🚨 Tratamento de Erros

O componente possui:
- **Reconexão automática** em caso de queda
- **Fallback visual** quando desconectado
- **Logs detalhados** para debugging
- **Armazenamento local** das notificações

## 📊 Exemplo de Uso Completo

```typescript
// No seu serviço de check-in
export class CheckinService {
  constructor(private signalRService: SignalRService) {}

  async realizarCheckin(dados: any) {
    // Fazer check-in na API...
    
    // Notificar outros usuários
    await this.signalRService.notifyApartamentoUpdate({
      id: Date.now().toString(),
      apartamentoId: dados.apartamentoId,
      codigo: dados.apartamentoCodigo,
      tipo: 'CHECKIN',
      status: 'OCUPADO',
      hospede: dados.hospede,
      valor: dados.valor,
      dataHora: new Date(),
      usuario: 'João Silva',
      observacoes: `Check-in realizado`
    });
  }
}
```

## 🎯 Status da Implementação

✅ **Serviço SignalR** - Completo  
✅ **Componente de Notificações** - Completo  
✅ **Interface Visual** - Completo  
✅ **Responsividade** - Completo  
⏳ **Backend Hub** - Necessita implementação  
⏳ **Integração com Controllers** - Necessita implementação  

---

🚀 **O componente está pronto para uso! Basta implementar o Hub no backend e começar a enviar notificações!**
