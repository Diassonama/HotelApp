import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable, BehaviorSubject } from 'rxjs';
import { map } from 'rxjs/operators';
import { environment } from '../../../environments/environment';

export interface ContaCliente {
  id?: number;
  clienteId: number;
  clienteNome: string;
  tipo: 'RECEBER' | 'PAGAR';
  descricao: string;
  valor: number;
  valorPago: number;
  valorPendente: number;
  dataVencimento: Date;
  dataPagamento?: Date;
  status: 'PENDENTE' | 'PAGO' | 'PARCIAL';
  observacoes?: string;
  checkinId?: number;
  createdAt?: Date;
  updatedAt?: Date;
}

export interface SaldoCliente {
  clienteId: number;
  clienteNome: string;
  saldoPositivo: number;
  saldoNegativo: number;
  saldoTotal: number;
  contasReceber: number;
  contasPagar: number;
}

export interface ContaClienteRequest {
  clienteId: number;
  tipo: 'RECEBER' | 'PAGAR';
  descricao: string;
  valor: number;
  valorPago?: number;
  dataVencimento: string;
  dataPagamento?: string;
  observacoes?: string;
  checkinId?: number;
}

export interface ContaClienteFilter {
  clienteId?: number;
  tipo?: 'RECEBER' | 'PAGAR';
  status?: 'PENDENTE' | 'PAGO' | 'PARCIAL';
  dataInicio?: string;
  dataFim?: string;
  page?: number;
  size?: number;
}

@Injectable({
  providedIn: 'root'
})
export class ContasClienteService {
  private apiUrl = `${environment.API_URL_BASE}${environment.API_URL_PATH}/contas-cliente`;
  private contasSubject = new BehaviorSubject<ContaCliente[]>([]);
  public contas$ = this.contasSubject.asObservable();

  constructor(private http: HttpClient) {}

  // Buscar todas as contas com filtros
  getContas(filtros: ContaClienteFilter = {}): Observable<any> {
    let params = new HttpParams();

    Object.keys(filtros).forEach(key => {
      const value = (filtros as any)[key];
      if (value !== null && value !== undefined && value !== '') {
        params = params.set(key, value.toString());
      }
    });

    return this.http.get<any>(`${this.apiUrl}`, { params }).pipe(
      map(response => {
        if (response.success && response.data) {
          this.contasSubject.next(response.data.content || response.data);
        }
        return response;
      })
    );
  }

  // Buscar contas por cliente
  getContasByCliente(clienteId: number): Observable<any> {
    return this.http.get<any>(`${this.apiUrl}/cliente/${clienteId}`).pipe(
      map(response => {
        if (response.success && response.data) {
          this.contasSubject.next(response.data);
        }
        return response;
      })
    );
  }

  // Buscar saldo do cliente
  getSaldoCliente(clienteId: number): Observable<SaldoCliente> {
    return this.http.get<any>(`${this.apiUrl}/cliente/${clienteId}/saldo`).pipe(
      map(response => response.data)
    );
  }

  // Criar nova conta
  criarConta(conta: ContaClienteRequest): Observable<any> {
    return this.http.post<any>(`${this.apiUrl}`, conta).pipe(
      map(response => {
        if (response.success) {
          this.atualizarListaLocal();
        }
        return response;
      })
    );
  }

  // Atualizar conta existente
  atualizarConta(id: number, conta: Partial<ContaClienteRequest>): Observable<any> {
    return this.http.put<any>(`${this.apiUrl}/${id}`, conta).pipe(
      map(response => {
        if (response.success) {
          this.atualizarListaLocal();
        }
        return response;
      })
    );
  }

  // Registrar pagamento
  registrarPagamento(id: number, valorPago: number, dataPagamento?: string, observacoes?: string): Observable<any> {
    const payload = {
      valorPago,
      dataPagamento: dataPagamento || new Date().toISOString().split('T')[0],
      observacoes
    };

    return this.http.post<any>(`${this.apiUrl}/${id}/pagamento`, payload).pipe(
      map(response => {
        if (response.success) {
          this.atualizarListaLocal();
        }
        return response;
      })
    );
  }

  // Excluir conta
  excluirConta(id: number): Observable<any> {
    return this.http.delete<any>(`${this.apiUrl}/${id}`).pipe(
      map(response => {
        if (response.success) {
          this.atualizarListaLocal();
        }
        return response;
      })
    );
  }

  // Aplicar saldo como desconto no checkin
  aplicarSaldoDesconto(clienteId: number, checkinId: number, valorDesconto: number): Observable<any> {
    const payload = {
      clienteId,
      checkinId,
      valorDesconto,
      tipo: 'DESCONTO_SALDO',
      descricao: `Desconto aplicado do saldo do cliente - Checkin #${checkinId}`
    };

    return this.http.post<any>(`${this.apiUrl}/aplicar-desconto`, payload).pipe(
      map(response => {
        if (response.success) {
          this.atualizarListaLocal();
        }
        return response;
      })
    );
  }

  // Gerar relatório de contas
  gerarRelatorio(filtros: ContaClienteFilter): Observable<any> {
    let params = new HttpParams();

    Object.keys(filtros).forEach(key => {
      const value = (filtros as any)[key];
      if (value !== null && value !== undefined && value !== '') {
        params = params.set(key, value.toString());
      }
    });

    return this.http.get<any>(`${this.apiUrl}/relatorio`, { params });
  }

  // Buscar contas vencidas
  getContasVencidas(clienteId?: number): Observable<any> {
    const url = clienteId
      ? `${this.apiUrl}/vencidas/cliente/${clienteId}`
      : `${this.apiUrl}/vencidas`;

    return this.http.get<any>(url);
  }

  // Consolidar contas do cliente (agrupar por tipo)
  consolidarContas(clienteId: number): Observable<any> {
    return this.http.post<any>(`${this.apiUrl}/cliente/${clienteId}/consolidar`, {});
  }

  // Métodos utilitários
  calcularStatus(valor: number, valorPago: number): 'PENDENTE' | 'PAGO' | 'PARCIAL' {
    if (valorPago === 0) return 'PENDENTE';
    if (valorPago >= valor) return 'PAGO';
    return 'PARCIAL';
  }

  calcularValorPendente(valor: number, valorPago: number): number {
    return Math.max(0, valor - valorPago);
  }

  isVencida(dataVencimento: Date | string): boolean {
    const data = typeof dataVencimento === 'string'
      ? new Date(dataVencimento)
      : dataVencimento;
    return data < new Date();
  }

  formatarMoeda(valor: number): string {
    return new Intl.NumberFormat('pt-AO', {
      style: 'currency',
      currency: 'AOA'
    }).format(valor);
  }

  // Atualizar lista local após operações CRUD
  private atualizarListaLocal(): void {
    // Recarregar a lista atual mantendo os filtros
    // Implementar conforme necessidade
  }

  // Limpar dados do serviço
  clear(): void {
    this.contasSubject.next([]);
  }
}
