# Checkout Manual Component - Guia de Uso

## Visão Geral
Componente modal para realizar check-out manual de hóspedes, permitindo controle completo sobre valores, datas e gestão de saldos devedores.

## Localização
- **Path**: `/src/app/components/checkout-manual/`
- **Component**: `CheckoutManualComponent`
- **Module**: `CheckoutManualModule`

## Funcionalidades

### 1. Formulário Completo
- **Data e Hora de Check-out**: Controle preciso do momento da saída
- **Valor Total**: Valor total da hospedagem
- **Valor Pago**: Valor já pago pelo hóspede
- **Saldo Devedor**: Calculado automaticamente (Valor Total - Valor Pago)
- **Observação**: Campo de texto livre para notas

### 2. Cálculo Automático
O componente calcula automaticamente o saldo devedor sempre que os valores total ou pago são alterados:

```typescript
calcularSaldoDevedor(): void {
  const valorTotal = this.checkoutForm.get('valorTotal')?.value || 0;
  const valorPago = this.checkoutForm.get('valorPago')?.value || 0;
  const saldoDevedor = valorTotal - valorPago;
  this.checkoutForm.patchValue({ saldoDevedor }, { emitEvent: false });
}
```

### 3. Validações
- Data de checkout obrigatória
- Hora de checkout obrigatória
- Valores não podem ser negativos
- Alerta quando existe saldo devedor
- Confirmação antes de processar checkout com pendências

### 4. Integração com Checkin
Carrega automaticamente os dados do check-in quando `checkinId` é fornecido:
- Nome do hóspede
- Número do apartamento
- Data de check-in
- Valores já registrados

## Como Usar

### Exemplo Básico

```typescript
import { Component } from '@angular/core';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { CheckoutManualComponent } from './components/checkout-manual';

@Component({
  selector: 'app-hospedagem',
  templateUrl: './hospedagem.component.html'
})
export class HospedagemComponent {

  constructor(private modalService: NgbModal) {}

  realizarCheckout(checkinId: number): void {
    const modalRef = this.modalService.open(CheckoutManualComponent, {
      backdrop: 'static',
      size: 'lg',
      keyboard: false,
      centered: true
    });

    // Passar o ID do checkin para o componente
    modalRef.componentInstance.checkinId = checkinId;

    modalRef.result.then(
      (result) => {
        console.log('Check-out realizado:', result);
        // Atualizar lista de hospedagens
        this.carregarHospedagens();
      },
      (reason) => {
        console.log('Modal fechado:', reason);
      }
    );
  }
}
```

### Exemplo com Dados do Checkin

```typescript
abrirCheckoutModal(checkin: any): void {
  const modalRef = this.modalService.open(CheckoutManualComponent, {
    backdrop: 'static',
    size: 'lg',
    keyboard: false,
    centered: true
  });

  // Configurar dados do checkin
  modalRef.componentInstance.checkinId = checkin.id;
  modalRef.componentInstance.checkinData = checkin;

  modalRef.result.then(
    (checkoutData) => {
      Swal.fire({
        icon: 'success',
        title: 'Check-out Realizado!',
        text: `Hóspede: ${checkin.hospede.nome}`,
        confirmButtonText: 'OK'
      });

      // Emitir evento ou atualizar lista
      this.onCheckoutRealizado.emit(checkoutData);
    }
  );
}
```

### Template HTML

```html
<!-- Botão para abrir modal de checkout -->
<button class="btn btn-danger"
        (click)="realizarCheckout(checkin.id)"
        *ngIf="checkin.status === 'Ativo'">
  <i class="fas fa-sign-out-alt me-2"></i>
  Check-out
</button>

<!-- Ou em uma tabela -->
<tr *ngFor="let checkin of checkins">
  <td>{{ checkin.hospede.nome }}</td>
  <td>{{ checkin.apartamento.numero }}</td>
  <td>{{ checkin.dataCheckin | date:'dd/MM/yyyy' }}</td>
  <td>
    <button class="btn btn-sm btn-danger"
            (click)="realizarCheckout(checkin.id)">
      <i class="fas fa-sign-out-alt"></i>
      Check-out
    </button>
  </td>
</tr>
```

## Interface do Request

```typescript
interface CheckoutRequest {
  checkinId: number;
  dataCheckout: string;      // Formato: YYYY-MM-DDTHH:mm:ss
  valorTotal: number;
  valorPago: number;
  saldoDevedor: number;
  observacao: string;
  utilizadorId: string;
}
```

## Resposta do Servidor

```typescript
interface CheckoutResponse {
  id: number;
  checkinId: number;
  dataCheckout: string;
  valorTotal: number;
  valorPago: number;
  saldoDevedor: number;
  observacao: string;
  status: string;
}
```

## Características Principais

### Alertas Inteligentes

1. **Saldo Devedor Positivo**:
```html
<div class="alert alert-danger" *ngIf="saldoDevedor > 0">
  Atenção! O hóspede possui um saldo devedor.
</div>
```

2. **Pagamento Completo**:
```html
<div class="alert alert-success" *ngIf="saldoDevedor <= 0">
  Pagamento completo! Todos os valores foram quitados.
</div>
```

### Confirmação de Checkout com Pendência

Quando existe saldo devedor, o sistema exibe confirmação:

```typescript
if (saldoDevedor > 0) {
  Swal.fire({
    icon: 'warning',
    title: 'Atenção!',
    text: `Existe um saldo devedor de ${formatCurrency(saldoDevedor)}. Deseja continuar?`,
    showCancelButton: true,
    confirmButtonText: 'Sim, continuar',
    cancelButtonText: 'Cancelar'
  }).then((result) => {
    if (result.isConfirmed) {
      this.processarCheckout();
    }
  });
}
```

### Resumo Visual

O componente exibe um resumo claro dos valores:

```
┌─────────────────────────────────┐
│ RESUMO DO CHECK-OUT             │
├─────────────────────────────────┤
│ Valor Total:      150.000,00 AOA│
│ Valor Pago:       100.000,00 AOA│
├─────────────────────────────────┤
│ Saldo Devedor:     50.000,00 AOA│
└─────────────────────────────────┘
```

## Integração com Backend

### Endpoint
```
POST /api/Checkin/Checkout
```

### Request Body
```json
{
  "checkinId": 15,
  "dataCheckout": "2026-01-27T14:30:00",
  "valorTotal": 150000.00,
  "valorPago": 100000.00,
  "saldoDevedor": 50000.00,
  "observacao": "Check-out antecipado com pendência de pagamento",
  "utilizadorId": "user123"
}
```

### Response (Sucesso)
```json
{
  "id": 25,
  "checkinId": 15,
  "dataCheckout": "2026-01-27T14:30:00",
  "valorTotal": 150000.00,
  "valorPago": 100000.00,
  "saldoDevedor": 50000.00,
  "status": "CheckoutComPendencia",
  "observacao": "Check-out antecipado com pendência de pagamento"
}
```

## Configuração do CheckinService

Certifique-se de que o `CheckinService` possui o método `checkout`:

```typescript
// checkin.service.ts
checkout(request: any): Observable<any> {
  return this.api.post('/Checkin/Checkout', request);
}
```

## Estilos e Design

### Cores
- **Header**: Vermelho (#dc3545) - tema de saída/checkout
- **Alertas**: Amarelo (warning), Verde (sucesso), Vermelho (perigo)
- **Saldo Devedor**: Vermelho quando positivo, Verde quando zero/negativo

### Responsividade
- Desktop: Modal largo (lg)
- Mobile: Botões em coluna, campos em 100% largura
- Tablet: Layout adaptativo

## Validações de Negócio

1. **Data de Checkout**: Não pode ser anterior à data de check-in
2. **Valor Total**: Deve ser maior ou igual a zero
3. **Valor Pago**: Não pode exceder o valor total
4. **Saldo Devedor**: Calculado automaticamente, não editável

## Exemplo Completo de Integração

```typescript
import { Component, OnInit } from '@angular/core';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { CheckoutManualComponent } from './components/checkout-manual';
import { CheckinService } from './core/services';

@Component({
  selector: 'app-hospedagens-ativas',
  templateUrl: './hospedagens-ativas.component.html'
})
export class HospedagensAtivasComponent implements OnInit {
  hospedagens: any[] = [];
  loading = false;

  constructor(
    private modalService: NgbModal,
    private checkinService: CheckinService
  ) {}

  ngOnInit(): void {
    this.carregarHospedagens();
  }

  carregarHospedagens(): void {
    this.loading = true;
    this.checkinService.loadAll({ status: 'Ativo' }).subscribe({
      next: (response) => {
        this.hospedagens = response;
        this.loading = false;
      },
      error: (error) => {
        console.error('Erro ao carregar hospedagens:', error);
        this.loading = false;
      }
    });
  }

  abrirModalCheckout(hospedagem: any): void {
    const modalRef = this.modalService.open(CheckoutManualComponent, {
      backdrop: 'static',
      size: 'lg',
      keyboard: false,
      centered: true
    });

    // Passar dados do checkin
    modalRef.componentInstance.checkinId = hospedagem.id;
    modalRef.componentInstance.checkinData = hospedagem;

    // Processar resultado
    modalRef.result.then(
      (checkoutData) => {
        console.log('Check-out realizado com sucesso:', checkoutData);

        // Recarregar lista
        this.carregarHospedagens();

        // Notificação de sucesso
        Swal.fire({
          icon: 'success',
          title: 'Check-out Realizado!',
          html: `
            <strong>Hóspede:</strong> ${hospedagem.hospede.nome}<br>
            <strong>Apartamento:</strong> ${hospedagem.apartamento.numero}<br>
            <strong>Saldo Devedor:</strong> ${this.formatCurrency(checkoutData.saldoDevedor)}
          `,
          confirmButtonText: 'OK'
        });
      },
      (reason) => {
        console.log('Modal fechado sem checkout:', reason);
      }
    );
  }

  formatCurrency(value: number): string {
    return new Intl.NumberFormat('pt-AO', {
      style: 'currency',
      currency: 'AOA'
    }).format(value);
  }
}
```

## Troubleshooting

### Modal não abre
- Verifique se `NgbModule` está importado
- Confirme que `CheckoutManualModule` está no app.module
- Verifique console para erros de importação

### Dados do checkin não carregam
- Confirme que `checkinId` está sendo passado corretamente
- Verifique se o endpoint `/api/Checkin/{id}` está funcionando
- Confirme que `CheckinService.loadById()` está implementado

### Erro ao processar checkout
- Verifique se o endpoint `/api/Checkin/Checkout` existe
- Confirme que o token de autenticação está válido
- Verifique se `CheckinService.checkout()` está implementado

### Saldo devedor não calcula
- Verifique se os campos `valorTotal` e `valorPago` têm valores numéricos
- Confirme que o `valueChanges` está sendo observado
- Verifique console para erros JavaScript

## Melhorias Futuras

1. **Impressão de Comprovante**: Gerar PDF de check-out
2. **Histórico de Pagamentos**: Exibir todos os pagamentos realizados
3. **Integração com Caixa**: Registrar movimento de saída
4. **Envio de Email**: Notificar hóspede sobre check-out
5. **Multi-idioma**: Suporte para i18n
6. **Validação de Horários**: Verificar se está no horário permitido

## Conclusão

O componente `CheckoutManualComponent` fornece uma interface completa e intuitiva para realizar check-outs manuais, com validações robustas, cálculos automáticos e gestão eficiente de saldos devedores, garantindo controle total sobre o processo de saída de hóspedes.
