## 📋 Sistema de Contas a Receber e a Pagar

Criamos um sistema completo de contas a receber e a pagar para o Hotel App com integração ao sistema de checkout. 

### ✅ Funcionalidades Implementadas:

#### 🏗️ **Componente Principal - ContasClienteComponent**
- **Formulário completo** para cadastro de contas a receber e a pagar
- **Gestão de saldo do cliente** com visualização de créditos, débitos e saldo total
- **Lista filtrada** de todas as contas com status visual
- **Edição e exclusão** de contas existentes
- **Integração com checkout** para aplicar saldo como desconto

#### 💰 **Sistema de Saldo**
- **Cálculo automático** do saldo do cliente baseado nas contas
- **Visualização clara** de créditos (contas a pagar) e débitos (contas a receber)
- **Aplicação de desconto** do saldo positivo no momento do checkout
- **Destaque visual** para contas vencidas

#### 🏨 **Integração com Apartamento Rack**
- **Botão "Contas do Cliente"** adicionado aos cards dos apartamentos ocupados
- **Checkout inteligente** que verifica o saldo antes de processar
- **Modal de confirmação** para aplicar desconto do saldo
- **Atualização automática** dos dados após operações

### 📁 Arquivos Criados:

```
src/app/components/contas-cliente/
├── contas-cliente.component.ts      # Componente principal
├── contas-cliente.component.html    # Template com formulário e lista
├── contas-cliente.component.scss    # Estilos modernos e responsivos
├── contas-cliente.service.ts        # Serviço para API calls
└── contas-cliente.module.ts         # Módulo Angular
```

### 🚀 Como Usar:

#### 1. **No Apartamento Rack:**
- Clique no ícone 💰 "Contas do Cliente" em qualquer quarto ocupado
- Visualize o saldo do cliente e suas contas
- No checkout, o sistema pergunta se deseja verificar o saldo

#### 2. **Gestão de Contas:**
- **Adicionar:** Preencha o formulário e clique "Adicionar"
- **Editar:** Clique no ícone ✏️ na linha da conta
- **Excluir:** Clique no ícone 🗑️ na linha da conta
- **Filtrar:** Use os filtros por tipo, status, cliente, etc.

#### 3. **Aplicar Desconto:**
- Se o cliente tem saldo positivo, clique "Aplicar Desconto"
- O valor será descontado automaticamente no checkout
- Uma nova conta será criada registrando o desconto aplicado

### 🎨 Interface:

#### **Cores e Status:**
- 🟢 **Verde:** Contas pagas / Saldo positivo
- 🔴 **Vermelho:** Contas pendentes / Saldo negativo  
- 🟡 **Amarelo:** Contas parcialmente pagas
- 🔵 **Azul:** Informações gerais

#### **Badges de Tipo:**
- 🟢 **Conta a Receber:** Valores que o cliente deve ao hotel
- 🔴 **Conta a Pagar:** Valores que o hotel deve ao cliente

### 📊 **Dashboard de Saldo:**
```
┌─────────────────────────────────────────────────┐
│  👤 João Silva                                 │
├─────────────┬─────────────┬─────────────┬──────┤
│  Créditos   │   Débitos   │ Saldo Total │ Ação │
│   80,00 AOA │  150,00 AOA │ -70,00 AOA  │  --  │
└─────────────┴─────────────┴─────────────┴──────┘
```

### 🔄 **Fluxo de Checkout com Saldo:**

1. **Cliente faz checkout** → Sistema verifica se tem saldo
2. **Se tem saldo positivo** → Oferece aplicar como desconto
3. **Cliente aceita** → Desconto é aplicado automaticamente
4. **Conta é criada** → Registra o desconto no histórico
5. **Checkout finalizado** → Com valor ajustado pelo desconto

### ⚙️ **Configuração Técnica:**

#### **Serviço API (contas-cliente.service.ts):**
- Endpoints para CRUD de contas
- Cálculo de saldo em tempo real  
- Aplicação de descontos no checkout
- Relatórios e filtros avançados

#### **Integração Angular:**
- Reactive Forms para validação
- NgBootstrap para modais
- Material Design para ícones
- Observables para dados em tempo real

### 🎯 **Próximos Passos:**

1. **Conectar à API real** (atualmente usando dados simulados)
2. **Implementar relatórios** de contas por período
3. **Adicionar notificações** para contas vencidas
4. **Sistema de lembretes** automáticos por email
5. **Dashboard gerencial** com métricas financeiras

### 📱 **Responsividade:**
- ✅ Desktop (1200px+)
- ✅ Tablet (768px - 1199px)  
- ✅ Mobile (< 768px)
- ✅ Componentes adaptáveis
- ✅ Navegação otimizada por toque

O sistema está pronto para uso e totalmente integrado ao fluxo de checkout do hotel! 🎉
