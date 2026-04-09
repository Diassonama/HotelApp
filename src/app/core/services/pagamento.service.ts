import { Injectable } from '@angular/core';
import { Observable, of } from 'rxjs';
import { delay } from 'rxjs/operators';

export interface FormaPagamento {
  id: string;
  nome: string;
  icone: string;
  ativo: boolean;
  taxas?: number;
}

export interface DadosPagamento {
  id?: number;
  pecaId: number;
  numeroFicha: string;
  formaPagamento: string;
  valorPago: number;
  observacoesPagamento?: string;
  emitirNotaFiscal: boolean;
  dadosCliente?: {
    nome: string;
    email: string;
    telefone: string;
    documento: string;
  };
  dataPagamento: Date;
  numeroTicket?: string;
  status: 'pendente' | 'confirmado' | 'cancelado';
}

@Injectable({
  providedIn: 'root'
})
export class PagamentoService {

  private formasPagamento: FormaPagamento[] = [
    { id: 'dinheiro', nome: 'Dinheiro', icone: 'payments', ativo: true },
    { id: 'cartao-debito', nome: 'Cartão Débito', icone: 'credit_card', ativo: true },
    { id: 'cartao-credito', nome: 'Cartão Crédito', icone: 'credit_card', ativo: true },
    { id: 'mbway', nome: 'MB Way', icone: 'smartphone', ativo: true },
    { id: 'multibanco', nome: 'Multibanco', icone: 'account_balance', ativo: true },
    { id: 'transferencia', nome: 'Transferência', icone: 'swap_horiz', ativo: true }
  ];

  private proximoNumeroTicket = 1;

  constructor() {
    console.log('PagamentoService inicializado');
  }

  getFormasPagamento(): Observable<FormaPagamento[]> {
    return of([...this.formasPagamento]).pipe(delay(200));
  }

  processarPagamento(dados: DadosPagamento): Observable<DadosPagamento> {
    const pagamentoProcessado: DadosPagamento = {
      ...dados,
      id: Date.now(),
      numeroTicket: this.gerarNumeroTicket(),
      status: 'confirmado'
    };

    return of(pagamentoProcessado).pipe(delay(1000));
  }

  private gerarNumeroTicket(): string {
    const hoje = new Date();
    const ano = hoje.getFullYear().toString().slice(-2);
    const mes = (hoje.getMonth() + 1).toString().padStart(2, '0');
    const dia = hoje.getDate().toString().padStart(2, '0');
    const numero = this.proximoNumeroTicket.toString().padStart(4, '0');
    this.proximoNumeroTicket++;
    return `TKT${ano}${mes}${dia}${numero}`;
  }
}
