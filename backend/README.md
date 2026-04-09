# Hotel Management System - Backend ASP.NET Core DDD

## Arquitetura

Este backend foi implementado seguindo os princípios de Domain-Driven Design (DDD) com a seguinte estrutura:

### 🏗️ Estrutura do Projeto

```
backend/
├── Hotel.Domain/           # Camada de Domínio
│   ├── Entities/          # Entidades de domínio
│   ├── Enums/             # Enumerações
│   └── ValueObjects/      # Objetos de valor
├── Hotel.Application/      # Camada de Aplicação
│   └── DTOs/              # Data Transfer Objects
├── Hotel.Infrastructure/   # Camada de Infraestrutura
│   └── SignalR/           # Implementação SignalR
└── Hotel.Api/             # Camada de Apresentação
    └── Controllers/       # Controllers da API
```

### 📋 Entidades Implementadas

#### 1. **BaseEntity**
- Entidade base com propriedades comuns (Id, CreatedAt, UpdatedAt, IsDeleted)
- Métodos auxiliares para controle de tempo e soft delete

#### 2. **Apartamento**
- Código, tipo, capacidade, valor da diária
- Status (Disponível, Ocupado, Reservado, Manutenção, Fora de Uso)
- Status de limpeza (Limpo, Sujo, Em Limpeza, Inspeção)
- Métodos de negócio para alteração de status

#### 3. **Usuario**
- Dados pessoais, email, login, senha hash
- Tipos de usuário (Administrador, Recepcionista, Gerente, Funcionário)
- Controle de ativação/desativação

#### 4. **Hospede**
- Dados pessoais completos com CPF, email, telefone
- Endereço completo
- Cálculo automático de idade

#### 5. **Reserva**
- Código, datas de check-in/check-out
- Controle de valores (total, pago, pendente)
- Status da reserva com regras de negócio
- Métodos para confirmação, cancelamento, etc.

#### 6. **Checkin**
- Processo completo de check-in/check-out
- Controle de taxas adicionais e danos
- Observações específicas para cada processo

#### 7. **Pagamento**
- Múltiplos tipos de pagamento
- Controle de status e transações
- Possibilidade de estorno com auditoria

### 🔧 Value Objects

#### Email
- Validação com regex
- Conversão automática para lowercase

#### CPF
- Validação completa de CPF brasileiro
- Formatação automática
- Verificação de dígitos verificadores

#### Telefone
- Suporte para telefone fixo (10 dígitos) e celular (11 dígitos)
- Formatação automática
- Identificação de tipo (celular/fixo)

### 🔔 Sistema SignalR

#### HotelNotificationHub
- Hub central para notificações em tempo real
- Gerenciamento de grupos de usuários
- Autenticação integrada

#### NotificationService
- Serviço para envio de notificações
- Métodos específicos para cada tipo de evento:
  - Alteração de status de apartamento
  - Check-in/Check-out realizados
  - Pagamentos recebidos
  - Reservas confirmadas/canceladas
  - Limpeza concluída
  - Solicitações de manutenção

#### Tipos de Notificação
```csharp
- apartamento_status_changed
- checkin_realizado
- checkout_realizado
- pagamento_recebido
- reserva_confirmada
- reserva_cancelada
- limpeza_concluida
- manutencao_solicitada
```

### 🌐 Controllers da API

#### ApartamentosController
- CRUD completo de apartamentos
- Endpoints especializados:
  - `PUT /api/apartamentos/{id}/status` - Alteração de status
  - `PUT /api/apartamentos/{id}/status-limpeza` - Alteração de status de limpeza
  - `GET /api/apartamentos/disponiveis` - Apartamentos disponíveis
  - `GET /api/apartamentos/ocupados` - Apartamentos ocupados

#### CheckinsController
- Criação e gerenciamento de check-ins
- Endpoint para check-out com taxas adicionais
- Cancelamento de check-ins
- Busca de check-ins ativos

#### PagamentosController
- Processamento de pagamentos
- Confirmação, reprovação e estorno
- Busca por reserva ou check-in
- Listagem de pagamentos pendentes

### 🔌 Integração com Frontend Angular

#### Configuração CORS
```csharp
services.AddCors(options =>
{
    options.AddPolicy("AllowAngularApp", builder =>
    {
        builder.WithOrigins("http://localhost:4200")
               .AllowAnyMethod()
               .AllowAnyHeader()
               .AllowCredentials();
    });
});
```

#### SignalR Hub Endpoint
```
/hotelNotificationHub
```

### 🚀 Como Executar

1. **Pré-requisitos:**
   - .NET 6.0 SDK
   - SQL Server LocalDB (ou SQL Server)

2. **Restaurar dependências:**
   ```bash
   cd backend
   dotnet restore
   ```

3. **Executar a aplicação:**
   ```bash
   cd Hotel.Api
   dotnet run
   ```

4. **Acessar Swagger:**
   ```
   https://localhost:5001/swagger
   ```

### 📊 Endpoints Principais

```
GET    /api/apartamentos
POST   /api/apartamentos
PUT    /api/apartamentos/{id}/status
PUT    /api/apartamentos/{id}/status-limpeza

POST   /api/checkins
PUT    /api/checkins/{id}/checkout
GET    /api/checkins/ativos

POST   /api/pagamentos
PUT    /api/pagamentos/{id}/confirmar
PUT    /api/pagamentos/{id}/estornar
```

### 🔮 Próximos Passos

1. **Entity Framework Setup:**
   - Implementar DbContext
   - Configurar mapeamentos
   - Adicionar migrations

2. **Repositórios:**
   - Implementar padrão Repository
   - Unit of Work

3. **Autenticação:**
   - JWT Bearer tokens
   - Autorização baseada em roles

4. **Validações:**
   - FluentValidation
   - Data Annotations

5. **Testes:**
   - Unit tests
   - Integration tests

### 💡 Características DDD Implementadas

- **Entidades ricas** com lógica de negócio
- **Value Objects** para conceitos específicos
- **Agregados** bem definidos
- **Serviços de domínio** para operações complexas
- **Eventos de domínio** via SignalR
- **Separação clara de responsabilidades** entre camadas

Este backend fornece uma base sólida para o sistema de gerenciamento hoteleiro, com notificações em tempo real e uma arquitetura escalável seguindo as melhores práticas do DDD.
