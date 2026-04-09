# Sistema de Saldo e Adiantamento de Empresas - Documentação Completa

## Visão Geral

Este documento descreve a implementação completa do sistema de gestão de saldo/adiantamento de empresas que permite às empresas fazerem pagamentos antecipados que podem ser utilizados para pagar hospedagens de seus hóspedes/funcionários.

## Funcionalidades Implementadas

### 1. Gestão de Saldo da Empresa (Módulo Independente)

**Localização:** `/empresa-saldo`

#### Componentes Criados:
- `empresa-saldo.component.ts` - Componente principal
- `empresa-saldo.component.html` - Template visual
- `empresa-saldo.component.scss` - Estilos
- `empresa-saldo.service.ts` - Serviço de API
- `empresa-saldo.model.ts` - Modelos TypeScript
- `empresa-saldo.module.ts` - Módulo Angular

#### Funcionalidades:
✅ **Adicionar Crédito** - Registrar adiantamentos/pagamentos das empresas
✅ **Debitar Saldo** - Registrar uso do saldo (automático ao pagar hospedagem)
✅ **Visualizar Saldo Atual** - Dashboard com saldo disponível por empresa
✅ **Extrato de Movimentos** - Histórico completo de créditos e débitos
✅ **Filtros Avançados** - Por empresa, tipo de lançamento, período
✅ **Exportar Relatórios** - Gerar PDF dos extratos
✅ **Validação de Saldo** - Verificar se há saldo suficiente

### 2. Integração com Pagamento de Hospedagem

**Localização:** Formulário de pagamento no componente `home`

#### Modificações no home.component.ts:

**Imports Adicionados:**
```typescript
import { EmpresaSaldoService } from '../../services/empresa-saldo.service';
import { EmpresaSaldo } from '../../models/empresa-saldo.model';
```

**Propriedades Adicionadas:**
```typescript
saldoEmpresaDisponivel: number = 0;
empresaHospedeSelecionado: any = null;
usandoSaldoEmpresa: boolean = false;
```

**Formulário Modificado (PagamentoForm):**
```typescript
UsarSaldoEmpresa: [false],        // Checkbox para usar saldo
EmpresaId: [''],                  // ID da empresa
ValorSaldoEmpresa: [0]            // Valor a usar do saldo
```

**Métodos Implementados:**

1. **`onUsarSaldoEmpresaChange(value: boolean)`**
   - Controla quando o usuário marca/desmarca usar saldo
   - Carrega saldo disponível da empresa
   - Calcula automaticamente valor restante

2. **`carregarSaldoEmpresa(empresaId: number)`**
   - Busca saldo atual da empresa na API
   - Atualiza valor disponível
   - Aplica saldo automaticamente

3. **`aplicarSaldoAutomaticamente()`**
   - Calcula quanto do saldo pode ser usado
   - Considera valor total e já pago
   - Define valor ótimo automaticamente

4. **`calcularValorRestante()`**
   - Calcula valor restante após aplicar saldo
   - Ajusta valores para não exceder o total
   - Valida limites

5. **`verificarEmpresaHospede(hospedeId: number)`**
   - Verifica se o hóspede pertence a uma empresa
   - Carrega informações da empresa
   - Habilita opção de usar saldo se aplicável

6. **`processarDebitoSaldoEmpresa(pagamentoId?: number)`**
   - Debita automaticamente o saldo após pagamento bem-sucedido
   - Registra movimento com referência do pagamento
   - Exibe notificações de sucesso/erro

7. **`formatCurrency(value: number)`**
   - Formata valores para moeda AOA (Kwanza Angolano)
   - Padrão pt-AO

**Modificação no Fluxo de Pagamento:**
```typescript
// No método onPagamento(), após sucesso:
if (response.success && this.usandoSaldoEmpresa) {
  await this.processarDebitoSaldoEmpresa(response.data?.id);
}
```

### 3. Interface Visual no Formulário de Pagamento

**Localização:** `home.component.html` (após campo "Tipo de Pagamento")

#### Elementos Visuais:

**Seção de Informação da Empresa:**
```html
<div class="empresa-credit-section" *ngIf="empresaHospedeSelecionado">
  <!-- Exibe apenas se hóspede pertencer a uma empresa -->
</div>
```

**Componentes da Interface:**

1. **Card de Informação**
   - Nome da empresa
   - Saldo disponível (destaque verde/vermelho)
   - Ícone de empresa

2. **Checkbox "Usar saldo da empresa"**
   - Visível apenas se saldo > 0
   - Ao marcar, habilita campo de valor

3. **Campo de Valor a Usar**
   - Input numérico com validação
   - Máximo = saldo disponível
   - Mostra dica com saldo máximo
   - Recalcula automaticamente valor restante

#### Estilos CSS (home.component.scss):

**Seção Visual:**
- Gradiente azul suave (`#f0f9ff` → `#e0f2fe`)
- Borda destacada azul (`#0ea5e9`)
- Bordas arredondadas (12px)
- Divisores visuais entre seções

**Indicadores de Estado:**
- Saldo disponível: Verde (`#065f46`)
- Saldo insuficiente: Vermelho (`#dc2626`)
- Ícones coloridos

**Responsividade:**
- Layout adaptável para mobile
- Campos em coluna única em telas pequenas

### 4. Modelos de Dados

**Arquivo:** `empresa-saldo.model.ts`

```typescript
// Enum para tipo de lançamento
export enum TipoLancamento {
  CREDITO = 0,  // Adiantamento/crédito
  DEBITO = 1    // Pagamento/débito
}

// Entidade principal
export interface EmpresaSaldo {
  id: number;
  empresaId: number;
  saldoAtual: number;
  dataCriacao: Date;
  dataAtualizacao: Date;
  empresa?: any;
}

// Movimentação
export interface EmpresaSaldoMovimento {
  id: number;
  empresaSaldoId: number;
  tipoLancamento: TipoLancamento;
  valor: number;
  saldoAnterior: number;
  saldoNovo: number;
  descricao: string;
  dataLancamento: Date;
  referencia?: string;
  empresaSaldo?: EmpresaSaldo;
}

// DTOs para requisições
export interface AdicionarSaldoRequest {
  empresaId: number;
  valor: number;
  descricao: string;
  referencia?: string;
}

export interface DebitarSaldoRequest {
  empresaId: number;
  valor: number;
  descricao: string;
  referencia?: string;
}
```

### 5. Serviço de API

**Arquivo:** `empresa-saldo.service.ts`

#### Endpoints Implementados:

```typescript
// Gestão de Saldo
getSaldos(): Observable<EmpresaSaldo[]>
getSaldoById(id: number): Observable<EmpresaSaldo>
getSaldoByEmpresa(empresaId: number): Observable<EmpresaSaldo>
getSaldoAtual(empresaId: number): Observable<SaldoEmpresaResponse>
adicionarSaldo(request: AdicionarSaldoRequest): Observable<any>
debitarSaldo(request: DebitarSaldoRequest): Observable<any>

// Movimentos
getMovimentos(): Observable<EmpresaSaldoMovimento[]>
getMovimentoById(id: number): Observable<EmpresaSaldoMovimento>
getMovimentosByEmpresaSaldo(empresaSaldoId: number): Observable<EmpresaSaldoMovimento[]>

// Consultas e Relatórios
verificarSaldoSuficiente(empresaId: number, valor: number): Observable<boolean>
getExtrato(empresaId: number, dataInicio?: Date, dataFim?: Date): Observable<ExtratoResponse>
```

### 6. Rotas Configuradas

**Arquivo:** `app-routing.module.ts`

```typescript
{
  path: 'empresa-saldo',
  loadChildren: () => import('./pages/empresa-saldo/empresa-saldo.module')
    .then(m => m.EmpresaSaldoModule),
  canActivate: [AuthGuard, RoleGuard],
  data: {
    title: 'Saldo de Empresas',
    breadcrumb: 'Saldo de Empresas'
  }
}
```

**URL de Acesso:** `http://[seu-dominio]/empresa-saldo`

## Fluxo de Uso

### Cenário 1: Empresa Adiciona Crédito

1. Acessa `/empresa-saldo`
2. Seleciona a empresa
3. Escolhe "Crédito" no tipo de lançamento
4. Informa valor e descrição
5. Clica em "Registrar"
6. Saldo é creditado e aparece no dashboard

### Cenário 2: Pagamento de Hospedagem com Saldo

1. No formulário de pagamento (home):
   - Sistema detecta que hóspede pertence a uma empresa
   - Mostra card com informações da empresa e saldo disponível
2. Usuário marca checkbox "Usar saldo da empresa"
3. Sistema:
   - Carrega saldo disponível
   - Calcula automaticamente quanto pode usar
   - Preenche campo com valor sugerido
4. Usuário pode ajustar o valor (até o limite do saldo)
5. Ao confirmar pagamento:
   - Pagamento é registrado normalmente
   - Saldo da empresa é debitado automaticamente
   - Movimento é registrado com referência ao pagamento

### Cenário 3: Consultar Extrato

1. Acessa `/empresa-saldo`
2. Seleciona empresa
3. Define filtros (período, tipo)
4. Visualiza histórico na tabela
5. Pode exportar PDF se necessário

## Validações Implementadas

### Frontend (Angular)
- ✅ Valor deve ser maior que zero
- ✅ Empresa deve ser selecionada
- ✅ Descrição é obrigatória
- ✅ Valor do saldo não pode exceder disponível
- ✅ Data de pagamento é obrigatória

### Lógica de Negócio
- ✅ Verifica saldo suficiente antes de debitar
- ✅ Impede débito se saldo insuficiente
- ✅ Registra movimento com saldo anterior e novo
- ✅ Mantém histórico completo de transações
- ✅ Calcula automaticamente valor restante do pagamento

## Segurança

- 🔒 Rotas protegidas com `AuthGuard` e `RoleGuard`
- 🔒 Validação de permissões no backend (necessário implementar)
- 🔒 Sanitização de inputs
- 🔒 Validação de valores numéricos

## Integração com Backend

### Endpoints Esperados (C# API):

```csharp
// Saldo
GET    /api/empresa-saldo
GET    /api/empresa-saldo/{id}
GET    /api/empresa-saldo/empresa/{empresaId}
GET    /api/empresa-saldo/empresa/{empresaId}/saldo-atual
POST   /api/empresa-saldo/adicionar
POST   /api/empresa-saldo/debitar

// Movimentos
GET    /api/empresa-saldo-movimento
GET    /api/empresa-saldo-movimento/{id}
GET    /api/empresa-saldo-movimento/empresa-saldo/{empresaSaldoId}
GET    /api/empresa-saldo-movimento/extrato/{empresaId}
```

### Modelos C# (Já existentes):

```csharp
public class EmpresaSaldo
{
    public int Id { get; set; }
    public int EmpresaId { get; set; }
    public decimal SaldoAtual { get; set; }
    public DateTime DataCriacao { get; set; }
    public DateTime DataAtualizacao { get; set; }
    public Empresa Empresa { get; set; }
}

public class EmpresaSaldoMovimento
{
    public int Id { get; set; }
    public int EmpresaSaldoId { get; set; }
    public TipoLancamento TipoLancamento { get; set; }
    public decimal Valor { get; set; }
    public decimal SaldoAnterior { get; set; }
    public decimal SaldoNovo { get; set; }
    public string Descricao { get; set; }
    public DateTime DataLancamento { get; set; }
    public string Referencia { get; set; }
    public EmpresaSaldo EmpresaSaldo { get; set; }
}

public enum TipoLancamento
{
    CREDITO = 0,
    DEBITO = 1
}
```

## Próximos Passos (Backend)

### 1. Criar Controllers

```csharp
[ApiController]
[Route("api/[controller]")]
public class EmpresaSaldoController : ControllerBase
{
    [HttpGet]
    public async Task<IActionResult> GetAll() { }
    
    [HttpGet("{id}")]
    public async Task<IActionResult> GetById(int id) { }
    
    [HttpGet("empresa/{empresaId}")]
    public async Task<IActionResult> GetByEmpresa(int empresaId) { }
    
    [HttpGet("empresa/{empresaId}/saldo-atual")]
    public async Task<IActionResult> GetSaldoAtual(int empresaId) { }
    
    [HttpPost("adicionar")]
    public async Task<IActionResult> AdicionarSaldo([FromBody] AdicionarSaldoRequest request) { }
    
    [HttpPost("debitar")]
    public async Task<IActionResult> DebitarSaldo([FromBody] DebitarSaldoRequest request) { }
}
```

### 2. Implementar Lógica de Negócio

- Criar `EmpresaSaldoService` no backend
- Implementar transações (BEGIN TRANSACTION/COMMIT)
- Adicionar validações de negócio
- Implementar logs de auditoria

### 3. Configurar Banco de Dados

Se ainda não existirem, criar as tabelas:

```sql
CREATE TABLE EmpresaSaldo (
    Id INT PRIMARY KEY IDENTITY,
    EmpresaId INT NOT NULL,
    SaldoAtual DECIMAL(18,2) NOT NULL DEFAULT 0,
    DataCriacao DATETIME NOT NULL DEFAULT GETDATE(),
    DataAtualizacao DATETIME NOT NULL DEFAULT GETDATE(),
    FOREIGN KEY (EmpresaId) REFERENCES Empresas(Id)
);

CREATE TABLE EmpresaSaldoMovimento (
    Id INT PRIMARY KEY IDENTITY,
    EmpresaSaldoId INT NOT NULL,
    TipoLancamento INT NOT NULL, -- 0=Crédito, 1=Débito
    Valor DECIMAL(18,2) NOT NULL,
    SaldoAnterior DECIMAL(18,2) NOT NULL,
    SaldoNovo DECIMAL(18,2) NOT NULL,
    Descricao NVARCHAR(500) NOT NULL,
    DataLancamento DATETIME NOT NULL DEFAULT GETDATE(),
    Referencia NVARCHAR(100),
    FOREIGN KEY (EmpresaSaldoId) REFERENCES EmpresaSaldo(Id)
);
```

## Testes Recomendados

### 1. Testes Unitários
- [ ] Validação de formulários
- [ ] Cálculos de saldo
- [ ] Formatação de moeda
- [ ] Filtros de data

### 2. Testes de Integração
- [ ] Adicionar crédito
- [ ] Debitar saldo
- [ ] Pagamento com saldo insuficiente
- [ ] Pagamento parcial com saldo
- [ ] Pagamento total com saldo

### 3. Testes de Interface
- [ ] Visualização correta de saldos
- [ ] Checkbox funciona corretamente
- [ ] Cálculo automático funciona
- [ ] Mensagens de erro aparecem
- [ ] Loading states

## Arquivos Criados/Modificados

### Novos Arquivos (7):
1. `/src/app/models/empresa-saldo.model.ts`
2. `/src/app/services/empresa-saldo.service.ts`
3. `/src/app/pages/empresa-saldo/empresa-saldo.component.ts`
4. `/src/app/pages/empresa-saldo/empresa-saldo.component.html`
5. `/src/app/pages/empresa-saldo/empresa-saldo.component.scss`
6. `/src/app/pages/empresa-saldo/empresa-saldo.module.ts`
7. Este documento: `EMPRESA_SALDO_DOCUMENTATION.md`

### Arquivos Modificados (3):
1. `/src/app/pages/home/home.component.ts` - Adicionados métodos e propriedades
2. `/src/app/pages/home/home.component.html` - Adicionado formulário de saldo
3. `/src/app/pages/home/home.component.scss` - Adicionados estilos
4. `/src/app/app-routing.module.ts` - Adicionada rota

## Configuração do Ambiente

### Variáveis de Ambiente

No `environment.ts`, verifique se a URL da API está configurada:

```typescript
export const environment = {
  production: false,
  apiUrl: 'http://localhost:5000' // Ajuste conforme necessário
};
```

## Troubleshooting

### Problema: Saldo não aparece
**Solução:** Verificar se o hóspede tem `empresaId` associado no banco de dados

### Problema: Débito não é registrado
**Solução:** Verificar se o endpoint `/api/empresa-saldo/debitar` está implementado

### Problema: Checkbox não aparece
**Solução:** Verificar se `empresaHospedeSelecionado` está sendo populado corretamente

### Problema: Valor não calcula automaticamente
**Solução:** Verificar se `calcularValorRestante()` está sendo chamado nos eventos corretos

## Considerações de Performance

- ✅ Usa `takeUntil` para evitar memory leaks
- ✅ Lazy loading do módulo empresa-saldo
- ✅ Validações no frontend para reduzir chamadas à API
- ✅ Formatação de moeda apenas na exibição
- ✅ Filtros implementados no backend (recomendado)

## Boas Práticas Aplicadas

- ✅ Separação de responsabilidades (component/service/model)
- ✅ Tipagem forte com TypeScript
- ✅ Reactive forms com validação
- ✅ RxJS para operações assíncronas
- ✅ Material Design para UI consistente
- ✅ Feedback visual para usuário (toasts, loading)
- ✅ Código comentado onde necessário
- ✅ Nomenclatura clara e consistente

## Conclusão

O sistema de saldo de empresas foi implementado com sucesso no frontend, incluindo:
- ✅ Módulo completo de gestão de saldo
- ✅ Integração com pagamento de hospedagem
- ✅ Interface visual intuitiva
- ✅ Validações e cálculos automáticos
- ✅ Registros de movimentação
- ✅ Sistema de débito automático

**Próximo Passo:** Implementar os endpoints no backend C# seguindo a estrutura descrita neste documento.
