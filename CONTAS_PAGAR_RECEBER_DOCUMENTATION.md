# Sistema de Contas a Pagar e Receber

## Visão Geral

Sistema completo para gerenciamento de contas a pagar (fornecedores) e contas a receber (empresas/clientes) com integração automática ao caixa.

## Estrutura do Projeto

### Models (`/src/app/core/models/contas.model.ts`)

#### Enumeração EstadoConta
- `Pendente`: Conta ainda não paga
- `Parcial`: Parcialmente paga
- `Paga`: Totalmente quitada
- `Cancelada`: Conta cancelada

#### Interfaces

**ContaPagar**
```typescript
{
  id: number;
  empresaId?: number;
  fornecedorNome: string;
  valorTotal: number;
  valorPago: number;
  saldo: number;
  dataEmissao: Date;
  dataVencimento?: Date;
  documento: string;
  observacao?: string;
  estado: EstadoConta;
}
```

**ContaReceber**
```typescript
{
  id: number;
  empresaId: number;
  checkinsId?: number;
  valorTotal: number;
  valorPago: number;
  saldo: number;
  dataEmissao: Date;
  dataVencimento?: Date;
  documento: string;
  observacao?: string;
  estado: EstadoConta;
}
```

### Serviços (`/src/app/core/services/contas.service.ts`)

#### Contas a Pagar
- `criarContaPagar(request)`: Cria nova conta a pagar
- `listarContasPagarPendentes()`: Lista todas as contas pendentes
- `pagarContaPagar(id, request)`: Registra pagamento e lança no caixa
- `getContaPagar(id)`: Busca conta específica

#### Contas a Receber
- `criarContaReceber(request)`: Cria nova conta a receber
- `listarContasReceberEmpresa(empresaId)`: Lista contas de uma empresa
- `buscarContaReceberPorCheckin(checkinId)`: Busca conta por check-in
- `pagarContaReceber(id, request)`: Registra recebimento e lança no caixa
- `getContaReceber(id)`: Busca conta específica

### Componentes

#### Contas a Pagar (`/src/app/pages/contas-pagar/`)

**Funcionalidades:**
- Criar novas contas a pagar
- Listar contas pendentes
- Registrar pagamentos parciais ou totais
- Geração automática de número de documento (CP0001, CP0002, etc.)
- Integração automática com caixa (saídas)

**Campos do Formulário:**
- Fornecedor (obrigatório)
- Empresa (opcional)
- Valor (obrigatório)
- Documento (auto-gerado)
- Vencimento (opcional)
- Observação (opcional)

**Campos do Pagamento:**
- Valor do Pagamento
- Tipo de Pagamento
- Plano de Contas
- Observação

#### Contas a Receber (`/src/app/pages/contas-receber/`)

**Funcionalidades:**
- Criar novas contas a receber
- Filtrar por empresa
- Listar contas por empresa
- Registrar recebimentos parciais ou totais
- Geração automática de número de documento (CR0001, CR0002, etc.)
- Integração automática com caixa (entradas)
- Vinculação com check-ins

**Campos do Formulário:**
- Empresa (obrigatório)
- Check-in ID (opcional)
- Valor (obrigatório)
- Documento (auto-gerado)
- Vencimento (opcional)
- Observação (opcional)

**Campos do Recebimento:**
- Valor do Recebimento
- Tipo de Pagamento
- Plano de Contas
- Observação

## Configuração

### 1. Adicionar rotas no `app-routing.module.ts`:

```typescript
{
  path: 'contas-pagar',
  component: ContasPagarComponent,
  canActivate: [AuthGuard]
},
{
  path: 'contas-receber',
  component: ContasReceberComponent,
  canActivate: [AuthGuard]
}
```

### 2. Importar módulos necessários

Os componentes usam:
- `ReactiveFormsModule`
- `CommonModule`
- `FormsModule`
- Font Awesome para ícones
- SweetAlert2 para notificações

### 3. Adicionar ao menu de navegação

```html
<a routerLink="/contas-pagar">
  <i class="fas fa-file-invoice-dollar"></i>
  Contas a Pagar
</a>

<a routerLink="/contas-receber">
  <i class="fas fa-file-invoice"></i>
  Contas a Receber
</a>
```

## API Endpoints (Backend)

### Contas a Pagar
- `POST /api/Contas/pagar` - Criar conta a pagar
- `GET /api/Contas/pagar/pendentes` - Listar pendentes
- `POST /api/Contas/pagar/{id}/pagamento` - Pagar conta

### Contas a Receber
- `POST /api/Contas/receber` - Criar conta a receber
- `GET /api/Contas/receber/empresa/{empresaId}` - Listar por empresa
- `GET /api/Contas/receber/checkin/{checkinId}` - Buscar por check-in
- `POST /api/Contas/receber/{id}/pagamento` - Receber pagamento

## Integração com Caixa

### Contas a Pagar
Ao registrar um pagamento:
- Cria lançamento de **SAÍDA** no caixa
- Tipo de lançamento: `TipoLancamento.S`
- Observação padrão: "Pagamento CP #{id}"

### Contas a Receber
Ao registrar um recebimento:
- Cria lançamento de **ENTRADA** no caixa
- Tipo de lançamento: `TipoLancamento.E`
- Observação padrão: "Recebimento CR #{id}"

## Fluxo de Uso

### Contas a Pagar

1. **Criar Conta**
   - Clicar em "Nova Conta"
   - Preencher fornecedor e valor
   - Documento é gerado automaticamente (CP0001, CP0002...)
   - Salvar

2. **Pagar Conta**
   - Localizar conta na lista
   - Clicar no botão de pagamento ($)
   - Informar valor (pode ser parcial)
   - Selecionar tipo de pagamento e plano de contas
   - Confirmar
   - Sistema lança automaticamente no caixa como saída

### Contas a Receber

1. **Criar Conta**
   - Clicar em "Nova Conta"
   - Selecionar empresa
   - Informar valor e opcionalmente check-in
   - Documento é gerado automaticamente (CR0001, CR0002...)
   - Salvar

2. **Receber Pagamento**
   - Filtrar por empresa
   - Localizar conta na lista
   - Clicar no botão de recebimento ($)
   - Informar valor (pode ser parcial)
   - Selecionar tipo de pagamento e plano de contas
   - Confirmar
   - Sistema lança automaticamente no caixa como entrada

## Geração de Documentos

O sistema gera automaticamente números de documento sequenciais:

- **Contas a Pagar**: CP0001, CP0002, CP0003...
- **Contas a Receber**: CR0001, CR0002, CR0003...

Os contadores são armazenados no `localStorage`:
- `contaPagarDocumentoContador`
- `contaReceberDocumentoContador`

## Validações

### Formulário de Criação
- Fornecedor/Empresa: obrigatório
- Valor: obrigatório e > 0
- Documento: obrigatório

### Formulário de Pagamento
- Valor: obrigatório, > 0 e <= saldo
- Tipo de Pagamento: obrigatório
- Plano de Contas: obrigatório
- Caixa deve estar aberto

## Estados das Contas

| Estado | Descrição | Classe CSS |
|--------|-----------|------------|
| Pendente | Ainda não paga | badge-warning (amarelo) |
| Parcial | Parcialmente paga | badge-info (azul) |
| Paga | Totalmente quitada | badge-success (verde) |
| Cancelada | Conta cancelada | badge-danger (vermelho) |

## Segurança

- Todas as rotas requerem autenticação (`AuthGuard`)
- Usuário atual é capturado automaticamente para registros
- Caixa atual é validado antes de processar pagamentos

## Próximos Passos

1. Implementar cancelamento de contas
2. Adicionar relatórios de contas a pagar/receber
3. Implementar dashboard com resumos
4. Adicionar exportação para Excel/PDF
5. Implementar notificações de vencimento
6. Adicionar filtros avançados (por período, estado, etc.)
7. Implementar histórico de pagamentos por conta

## Troubleshooting

### Erro: Caixa não encontrado
- Verificar se há um caixa aberto
- Abrir caixa antes de processar pagamentos

### Documento duplicado
- Limpar localStorage se necessário
- Sistema deve aceitar documentos customizados

### Conta não atualiza após pagamento
- Verificar se o filtro está ativo
- Recarregar lista manualmente se necessário
