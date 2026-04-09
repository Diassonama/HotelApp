# Abertura de Caixa (Cashier Opening) Component

## Visão Geral
Componente modal para abertura de caixa diário. Este é um componente atualizado que complementa o sistema de gestão financeira do HotelApp.

## Localização
- **Path**: `/src/app/components/abertura-caixa/`
- **Component**: `AberturaCaixaComponent`
- **Module**: `AberturaCaixaModule`

## Arquivos
```
src/app/components/abertura-caixa/
├── abertura-caixa.component.ts      # Lógica do componente
├── abertura-caixa.component.html    # Template do modal
├── abertura-caixa.component.scss    # Estilos
├── abertura-caixa.module.ts         # Módulo Angular
└── index.ts                         # Exports
```

## Funcionalidades

### 1. Formulário de Abertura
O componente apresenta um formulário reativo com os seguintes campos:

- **Data de Abertura**: Data atual (pré-preenchida)
- **Valor Inicial**: Valor em dinheiro disponível no caixa (obrigatório, mínimo 0)
- **Observação**: Campo de texto livre para notas
- **Utilizador ID**: ID do utilizador (preenchido automaticamente)

### 2. Validações
```typescript
caixaForm = this.fb.group({
  dataAbertura: [new Date().toISOString().split('T')[0], Validators.required],
  valorInicial: [0, [Validators.required, Validators.min(0)]],
  observacao: [''],
  utilizadorId: [0, Validators.required]
});
```

### 3. Integração com Serviços
- **CaixaService**: `abrirCaixa(request)` - Abre novo caixa
- **AuthService**: `getUserId()` - Obtém ID do utilizador autenticado
- **NgbActiveModal**: Controle do modal (abrir/fechar)

### 4. Fluxo de Abertura
1. Modal é aberto (via `NgbModal`)
2. Formulário é inicializado com data atual e ID do utilizador
3. Utilizador preenche valor inicial e observação
4. Ao submeter:
   - Validações são executadas
   - Request é enviado via `CaixaService.abrirCaixa()`
   - SweetAlert2 exibe sucesso/erro
   - Modal é fechado retornando os dados do caixa

## Uso

### Como Abrir o Modal

```typescript
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { AberturaCaixaComponent } from './components/abertura-caixa';

constructor(private modalService: NgbModal) {}

abrirCaixa(): void {
  const modalRef = this.modalService.open(AberturaCaixaComponent, {
    backdrop: 'static',
    size: 'md',
    keyboard: false,
    centered: true
  });

  modalRef.result.then(
    (caixaData) => {
      console.log('Caixa aberto:', caixaData);
      // Processar dados do caixa aberto
    },
    (reason) => {
      console.log('Modal fechado sem abrir caixa:', reason);
    }
  );
}
```

### Abertura Automática no Home (ngAfterViewInit)

O componente `HomeComponent` já possui lógica para verificar se o caixa está aberto e, caso não esteja (caixaId === 0), abrir automaticamente o modal:

```typescript
ngAfterViewInit() {
  this.caixaService.caixaAtual({}).subscribe({
    next: (data: any) => {
      console.log(data);
      this.CaixaId = data;

      if (data === 0) {
        this.abrirModalAberturaCaixa();
      }
    },
    error: (err) => {
      console.error('Erro ao buscar caixa atual:', err);
    },
  });
}

private abrirModalAberturaCaixa() {
  this.modalService.open(AberturaCaixaComponent, {
    backdrop: 'static',
    size: 'md',
    keyboard: false,
    centered: true,
  }).result.then(
    (result) => {
      this.closeResult = `Closed with: ${result}`;
    },
    (reason) => {
      console.log('Modal dismissado:', reason);
    }
  );
}
```

## Interface do Request

```typescript
interface AbrirCaixaRequest {
  dataAbertura: string;      // Formato: YYYY-MM-DD
  valorInicial: number;      // Valor decimal >= 0
  observacao: string;        // Texto livre
  utilizadorId: string;      // ID do utilizador
}
```

## Resposta do Servidor

Após abertura bem-sucedida, o servidor retorna os dados do caixa criado:

```typescript
interface CaixaResponse {
  id: number;
  dataAbertura: string;
  valorInicial: number;
  saldoAtual: number;
  observacao: string;
  utilizadorId: string;
  status: string;
  // ... outros campos
}
```

## Características do Modal

### Configuração
- **backdrop**: `'static'` - Não fecha ao clicar fora
- **size**: `'md'` - Tamanho médio
- **keyboard**: `false` - Não fecha com ESC
- **centered**: `true` - Centralizado na tela

### Layout
- Header azul com ícone de caixa registradora
- Alerta informativo sobre o propósito
- Formulário responsivo com validações visuais
- Sumário do valor inicial
- Botões de ação (Cancelar/Abrir Caixa)
- Loading state durante submissão

### Validações Visuais
- Campos obrigatórios marcados com `*`
- Feedback visual: `.is-invalid` em campos com erro
- Mensagens de erro específicas para cada validação
- Botão submit desabilitado quando formulário inválido

## Formatação de Moeda

O componente inclui método helper para formatação de valores em Kwanza (AOA):

```typescript
formatCurrency(value: number): string {
  return new Intl.NumberFormat('pt-AO', {
    style: 'currency',
    currency: 'AOA',
    minimumFractionDigits: 2
  }).format(value);
}
```

## Notificações

### Sucesso
```typescript
Swal.fire({
  icon: 'success',
  title: 'Sucesso!',
  text: 'Caixa aberto com sucesso',
  confirmButtonText: 'OK'
});
```

### Erro
```typescript
Swal.fire({
  icon: 'error',
  title: 'Erro!',
  text: error.error?.message || 'Não foi possível abrir o caixa',
  confirmButtonText: 'OK'
});
```

## Integração com Backend

### Endpoint
```
POST /api/Caixa/abrir
```

### Request Body
```json
{
  "dataAbertura": "2024-01-15",
  "valorInicial": 5000.00,
  "observacao": "Abertura de caixa - turno manhã",
  "utilizadorId": "user123"
}
```

### Response (Sucesso)
```json
{
  "id": 15,
  "dataAbertura": "2024-01-15T00:00:00",
  "valorInicial": 5000.00,
  "saldoAtual": 5000.00,
  "observacao": "Abertura de caixa - turno manhã",
  "utilizadorId": "user123",
  "status": "Aberto"
}
```

## Estilos SCSS

### Cores
- **Primary**: `#0056b3` (Azul)
- **Success**: `#28a745` (Verde)
- **Danger**: `#dc3545` (Vermelho)
- **Info**: `#e7f3ff` (Azul claro para alertas)

### Responsividade
- Mobile-first design
- Botões em coluna em telas pequenas (< 576px)
- Campos ocupam 100% da largura

### Animações
- Hover effects nos botões
- `transform: translateY(-1px)` no hover
- `box-shadow` para profundidade
- Transições suaves (`transition: all 0.3s ease`)

## Dependências

### Angular Modules
```typescript
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormsModule } from '@angular/forms';
```

### Third-party Libraries
```typescript
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import Swal from 'sweetalert2';
```

### Services
```typescript
import { CaixaService } from '../../core/services';
import { AuthService } from '../../core/services';
```

## Notas Importantes

1. **Componentes Existentes**: O projeto possui outros componentes de abertura de caixa em:
   - `/src/app/components/AberturCaixa/abertura-caixa.component.ts`
   - `/src/app/components/caixa/abertura-caixa/abertura-caixa.component.ts`

   Este componente (`/src/app/components/abertura-caixa/`) é uma versão atualizada e standalone.

2. **Integração no Home**: O `HomeComponent` já está configurado para usar automaticamente a lógica de verificação de caixa aberto no `ngAfterViewInit`.

3. **Importação**: Para usar este componente:
   ```typescript
   import { AberturaCaixaModule } from './components/abertura-caixa';

   // ou no app.module.ts
   imports: [AberturaCaixaModule]
   ```

4. **Pré-requisitos**: Antes de usar, certifique-se de que:
   - CaixaService está configurado com endpoint correto
   - AuthService retorna getUserId() válido
   - Backend suporta o endpoint `/api/Caixa/abrir`

## Exemplo Completo de Uso

```typescript
import { Component, OnInit, AfterViewInit } from '@angular/core';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { CaixaService } from './core/services';
import { AberturaCaixaComponent } from './components/abertura-caixa';

@Component({
  selector: 'app-dashboard',
  templateUrl: './dashboard.component.html'
})
export class DashboardComponent implements OnInit, AfterViewInit {
  caixaId: number = 0;

  constructor(
    private modalService: NgbModal,
    private caixaService: CaixaService
  ) {}

  ngOnInit(): void {}

  ngAfterViewInit(): void {
    // Verificar se caixa está aberto
    this.caixaService.caixaAtual({}).subscribe({
      next: (caixaId: number) => {
        this.caixaId = caixaId;

        // Se caixa não está aberto (ID = 0), abrir modal
        if (caixaId === 0) {
          this.abrirModalCaixa();
        }
      },
      error: (err) => {
        console.error('Erro ao verificar caixa:', err);
      }
    });
  }

  abrirModalCaixa(): void {
    const modalRef = this.modalService.open(AberturaCaixaComponent, {
      backdrop: 'static',
      size: 'md',
      keyboard: false,
      centered: true
    });

    modalRef.result.then(
      (caixaData) => {
        console.log('Caixa aberto:', caixaData);
        this.caixaId = caixaData.id;
        // Atualizar estado da aplicação
      },
      (reason) => {
        console.log('Modal fechado:', reason);
        // Tratar fechamento sem abertura
      }
    );
  }

  // Botão manual para abrir caixa
  abrirCaixaManual(): void {
    this.abrirModalCaixa();
  }
}
```

## Troubleshooting

### Modal não abre
- Verifique se `NgbModule` está importado no módulo
- Confirme que `AberturaCaixaModule` está importado
- Verifique console para erros de importação

### Erro ao submeter
- Confirme que o endpoint `/api/Caixa/abrir` existe
- Verifique se o token de autenticação está válido
- Confirme que `CaixaService.abrirCaixa()` está implementado

### Validações não funcionam
- Verifique se `ReactiveFormsModule` está importado
- Confirme que os campos do formulário correspondem ao template
- Verifique se `.markAsTouched()` está sendo chamado

### Formatação de moeda incorreta
- Confirme o locale configurado (`pt-AO`)
- Verifique se `Intl.NumberFormat` é suportado pelo navegador
- Use polyfill se necessário para navegadores antigos

## Melhorias Futuras

1. **Multi-idioma**: Suporte para i18n
2. **Campos customizáveis**: Permitir configuração de campos via input
3. **Histórico**: Botão para ver histórico de aberturas
4. **Validação de turno**: Verificar se já existe abertura para o turno atual
5. **Impressão**: Gerar comprovante de abertura
6. **Sugestão de valor**: Baseado em fechamento anterior

## Conclusão

Este componente fornece uma interface moderna e intuitiva para abertura de caixa diário, com validações robustas, feedback visual claro e integração completa com o sistema de gestão financeira do HotelApp.
