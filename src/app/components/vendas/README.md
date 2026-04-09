# Componente Vendas

## Descrição
O componente Vendas é um sistema completo de ponto de venda (PDV) baseado no componente consumo-hospede. Este componente permite gerenciar vendas para diferentes tipos de clientes com funcionalidades completas de carrinho, cálculo de valores e processamento de pagamentos.

## Funcionalidades

### 1. Gestão de Clientes
- **Tipos de Cliente**: Balcão e Cliente Registrado
- **Dados do Cliente**: Nome, telefone, email
- **Seleção de Cliente**: Dropdown com clientes cadastrados
- **Validação**: Campos obrigatórios para clientes registrados

### 2. Catálogo de Produtos
- **Categorias**: Bebidas, lanches, doces, pratos
- **Filtros**: Busca por nome e filtro por categoria
- **Informações**: Nome, descrição, preço, disponibilidade
- **Interface**: Grid responsivo com cards de produtos

### 3. Carrinho de Vendas
- **Adição/Remoção**: Produtos podem ser adicionados e removidos
- **Quantidades**: Controle de quantidade por produto
- **Cálculos**: Subtotal por item e total geral
- **Persistência**: Carrinho mantido durante a sessão

### 4. Configurações de Venda
- **Tipos de Venda**: Balcão, delivery, mesa
- **Desconto**: Percentual de desconto aplicável
- **Taxa de Serviço**: Taxa adicional configurável
- **Observações**: Campo para observações da venda

### 5. Processamento de Pagamento
- **Tipos de Pagamento**: Dinheiro, cartões, PIX, vale refeição
- **Cálculo de Troco**: Automático quando necessário
- **Validações**: Valor mínimo e campos obrigatórios
- **Confirmação**: Modal de finalização com resumo

### 6. Interface e UX
- **Layout Responsivo**: 3 colunas em desktop, adaptável para mobile
- **Material Design**: Componentes Angular Material
- **Feedback Visual**: SweetAlert2 para notificações
- **Animações**: Transições suaves e efeitos hover

## Estrutura de Arquivos

```
vendas/
├── vendas.component.ts          # Lógica principal do componente
├── vendas.component.html        # Template HTML
├── vendas.component.scss        # Estilos SCSS
├── vendas.module.ts             # Módulo do componente
├── vendas-routing.module.ts     # Configuração de rotas
└── README.md                    # Documentação
```

## Dependências

### Angular Material
- MatCardModule
- MatFormFieldModule
- MatInputModule
- MatSelectModule
- MatButtonModule
- MatIconModule
- MatChipsModule
- MatRadioModule

### Outras Dependências
- ReactiveFormsModule (Angular Forms)
- SweetAlert2 (Alertas e notificações)
- Bootstrap (Modal de pagamento)
- jQuery (Controle de modais)

## Dados Mock

O componente utiliza dados simulados para desenvolvimento:

### Clientes
```typescript
[
  { id: 1, nome: 'João Silva', telefone: '(11) 99999-9999', email: 'joao@email.com', tipo: 'VIP' },
  { id: 2, nome: 'Maria Santos', telefone: '(11) 88888-8888', email: 'maria@email.com', tipo: 'Regular' }
]
```

### Produtos
```typescript
[
  { id: 1, nome: 'Coca-Cola 350ml', preco: 4.50, categoria: 'bebidas' },
  { id: 5, nome: 'Sanduíche Natural', preco: 12.00, categoria: 'lanches' }
]
```

### Tipos de Pagamento
```typescript
[
  { id: 1, nome: 'Dinheiro', taxa: 0 },
  { id: 2, nome: 'Cartão de Débito', taxa: 1.5 }
]
```

## Fluxo de Uso

1. **Seleção do Cliente**: Escolher tipo e dados do cliente
2. **Seleção de Produtos**: Filtrar e adicionar produtos ao carrinho
3. **Configuração da Venda**: Definir tipo, desconto e taxa de serviço
4. **Revisão do Carrinho**: Verificar itens e quantidades
5. **Finalização**: Processar pagamento e confirmar venda

## Métodos Principais

### Gestão de Cliente
- `selecionarCliente(clienteId)`: Seleciona cliente registrado
- `resetarCliente()`: Limpa dados do cliente

### Gestão de Produtos
- `filtrarProdutos()`: Aplica filtros de busca e categoria
- `adicionarProdutoCarrinho(produto)`: Adiciona produto ao carrinho
- `removerProdutoCarrinho(index)`: Remove produto do carrinho
- `alterarQuantidade(index, quantidade)`: Altera quantidade do item

### Cálculos
- `calcularValores()`: Recalcula totais, desconto e taxa
- `prepararDadosVenda()`: Monta objeto completo da venda

### Finalização
- `finalizarVenda()`: Inicia processo de pagamento
- `confirmarPagamento()`: Processa pagamento final
- `processarVenda()`: Simula envio ao backend
- `resetarVenda()`: Limpa formulários para nova venda

## Validações

### Cliente
- Tipo de cliente obrigatório
- Campos obrigatórios para cliente registrado

### Carrinho
- Pelo menos um item no carrinho
- Quantidades mínimas respeitadas

### Pagamento
- Tipo de pagamento obrigatório
- Valor pago maior ou igual ao total
- Campos numéricos validados

## Responsividade

### Desktop (>1400px)
- Layout de 3 colunas
- Todas as funcionalidades visíveis

### Tablet (968px - 1400px)
- Layout de 2 colunas
- Carrinho ocupa linha inteira

### Mobile (<968px)
- Layout de 1 coluna
- Interface otimizada para toque
- Modais adaptados para tela pequena

## Integração com Backend

Para integrar com o backend, substitua os métodos mock por serviços reais:

```typescript
// Exemplo de integração
constructor(
  private fb: FormBuilder,
  private vendaService: VendaService,
  private clienteService: ClienteService,
  private produtoService: ProdutoService
) {}

private loadClientes(): void {
  this.clienteService.getClientes().subscribe(clientes => {
    this.clientes = clientes;
  });
}
```

## Customização

### Temas
Modifique as variáveis SCSS para personalizar cores:

```scss
$primary-color: #2196F3;
$secondary-color: #FFC107;
$success-color: #4CAF50;
```

### Categorias
Adicione novas categorias de produtos modificando o array de produtos e filtros.

### Tipos de Pagamento
Configure tipos de pagamento específicos no método `loadTiposPagamento()`.

## Notas de Desenvolvimento

- Baseado no componente consumo-hospede
- Utiliza Reactive Forms para validação
- Implementa padrões de UX modernos
- Preparado para integração com APIs REST
- Código limpo e bem documentado
