# Componente de Lançamento de Consumo de Hóspedes

Este componente permite registrar o consumo de produtos pelos hóspedes do hotel, tanto do frigobar quanto do restaurante.

## Funcionalidades

### 1. Seleção de Hóspede
- Selecionar apartamento ocupado
- Selecionar hóspede específico do apartamento
- Visualização das informações do hóspede selecionado

### 2. Configuração do Consumo
- **Tipo de Consumo**: Frigobar ou Restaurante
- **Forma de Pagamento**: 
  - Fiado (pagamento no checkout)
  - À vista (pagamento imediato)
- Campo para observações

### 3. Seleção de Produtos
- Catálogo de produtos em formato de cards
- Filtro por categoria e busca por nome
- Produtos organizados por tipo (frigobar/restaurante)
- Adição rápida ao carrinho com um clique

### 4. Carrinho de Consumo
- Lista de produtos selecionados
- Controle de quantidade (+ / -)
- Remoção de itens
- Cálculo automático do total
- Botões de ação (limpar carrinho, finalizar)

### 5. Processamento de Pagamento
- Modal dedicado para pagamento à vista
- Seleção do tipo de pagamento
- Suporte a pagamentos parciais
- Confirmações de segurança

### 6. Finalização
- Opções pós-registro:
  - Imprimir recibo
  - Registrar novo consumo
  - Fechar operação

## Estrutura de Arquivos

```
consumo-hospede/
├── consumo-hospede.component.ts          # Lógica principal
├── consumo-hospede.component.html        # Template
├── consumo-hospede.component.scss        # Estilos
├── consumo-hospede-page.component.ts     # Página container
├── consumo-hospede.module.ts             # Módulo
├── consumo-hospede-routing.module.ts     # Roteamento
└── README.md                             # Documentação
```

## Como Usar

### 1. Importar o Módulo
```typescript
import { ConsumoHospedeModule } from './components/consumo-hospede/consumo-hospede.module';

@NgModule({
  imports: [ConsumoHospedeModule]
})
export class AppModule { }
```

### 2. Adicionar Rota
```typescript
const routes: Routes = [
  {
    path: 'consumo-hospede',
    loadChildren: () => import('./components/consumo-hospede/consumo-hospede.module').then(m => m.ConsumoHospedeModule)
  }
];
```

### 3. Usar o Componente
```html
<app-consumo-hospede></app-consumo-hospede>
```

## Dados Simulados

O componente inclui dados simulados para demonstração:

### Apartamentos
- Apt. 101 - Standard
- Apt. 102 - Deluxe  
- Apt. 201 - Suite

### Produtos
- **Frigobar**: Água, Refrigerante, Cerveja
- **Restaurante**: Sanduíches, Sucos, Pratos executivos

### Tipos de Pagamento
- Dinheiro
- Cartão de Débito
- Cartão de Crédito
- Transferência

## Integração com Backend

Para integrar com o backend real, implemente os seguintes serviços:

### Services Necessários
```typescript
// Apartamentos ocupados
checkinService.getApartamentosOcupados()

// Hóspedes por apartamento
hospedagemService.getHospedesPorApartamento(apartamentoId)

// Produtos disponíveis
produtoService.loadAll()

// Salvar consumo
consumoService.create(dadosConsumo)

// Impressão de recibo
impressaoService.imprimirReciboConsumo(consumoId)
```

## Responsividade

O componente é totalmente responsivo:
- **Desktop**: Layout em 3 colunas (seleção | produtos | carrinho)
- **Tablet/Mobile**: Layout empilhado com navegação otimizada

## Tecnologias Utilizadas

- **Angular 12+**: Framework principal
- **Angular Material**: Componentes UI
- **Reactive Forms**: Gerenciamento de formulários
- **SweetAlert2**: Modais e alertas
- **SCSS**: Estilização avançada
- **Bootstrap**: Grid responsivo

## Próximos Passos

1. **Integração com API**: Conectar com endpoints reais
2. **Serviço de Produtos**: Implementar carregamento dinâmico
3. **Impressão**: Integrar com sistema de impressão
4. **Relatórios**: Adicionar relatórios de consumo
5. **Notificações**: Integrar com sistema de notificações
6. **Auditoria**: Log de todas as operações

## Customização

### Estilos
Personalize as cores e layout editando o arquivo SCSS:
```scss
// Cores principais
$primary-color: #007bff;
$success-color: #28a745;
$warning-color: #ffc107;
$danger-color: #dc3545;
```

### Validações
Adicione validações customizadas no FormBuilder:
```typescript
this.selecaoForm = this.fb.group({
  apartamentoId: ['', [Validators.required, customValidator]],
  hospedeId: ['', [Validators.required]]
});
```
