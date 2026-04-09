import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import {
  EmpresaSaldo,
  EmpresaSaldoMovimento,
  AdicionarSaldoRequest,
  DebitarSaldoRequest,
  SaldoEmpresaResponse
} from '../../core/models/index';



@Injectable({
  providedIn: 'root'
})
export class EmpresaSaldoService {
  private apiUrl = `${environment.API_URL_BASE}${environment.API_URL_PATH}/empresaSaldo`;

  constructor(private http: HttpClient) {}

  // Obter saldo de uma empresa
  getSaldoByEmpresa(empresaId: number): Observable<EmpresaSaldo> {
    return this.http.get<EmpresaSaldo>(`${this.apiUrl}/empresa/${empresaId}`);
  }

  // Obter saldo atual de uma empresa
  getSaldoAtual(empresaId: number): Observable<SaldoEmpresaResponse> {
    console.log('Buscando saldo atual para empresa ID:', empresaId);
    return this.http.get<SaldoEmpresaResponse>(`${this.apiUrl}/${empresaId}/saldo-atual`);
  }

  // Obter todos os saldos de empresas
  getAllSaldos(): Observable<EmpresaSaldo[]> {
    return this.http.get<EmpresaSaldo[]>(`${this.apiUrl}`);
  }

  // Adicionar saldo (crédito/adiantamento)
  adicionarSaldo(request: AdicionarSaldoRequest): Observable<any> {
    return this.http.post(`${this.apiUrl}/adicionar-credito`, request);
  }

  // Debitar saldo (uso/pagamento)
  debitarSaldo(request: DebitarSaldoRequest): Observable<any> {
    return this.http.post(`${this.apiUrl}/debitar-saldo`, request);
  }

  // Obter movimentos de uma empresa
  getMovimentosByEmpresa(empresaId: number, startDate?: Date, endDate?: Date): Observable<EmpresaSaldoMovimento[]> {
    let params = new HttpParams();
    if (startDate) {
      const formattedStart = startDate.toISOString().split('T')[0];
      params = params.set('startDate', formattedStart);
    }
    if (endDate) {
      const formattedEnd = endDate.toISOString().split('T')[0];
      params = params.set('endDate', formattedEnd);
    }
    return this.http.get<EmpresaSaldoMovimento[]>(`${this.apiUrl}/${empresaId}/movimentacoes`, { params });
  }

  // Obter todos os movimentos
  getAllMovimentos(startDate?: Date, endDate?: Date): Observable<EmpresaSaldoMovimento[]> {
    let params = new HttpParams();
    if (startDate) {
      const formattedStart = startDate.toISOString().split('T')[0];
      params = params.set('startDate', formattedStart);
    }
    if (endDate) {
      const formattedEnd = endDate.toISOString().split('T')[0];
      params = params.set('endDate', formattedEnd);
    }
    return this.http.get<EmpresaSaldoMovimento[]>(`${this.apiUrl}/EmpresaSaldo`, { params });
  }

  // Verificar se há saldo suficiente
  verificarSaldoSuficiente(empresaId: number, valor: number): Observable<boolean> {
    return this.http.get<boolean>(`${this.apiUrl}/empresa/${empresaId}/suficiente/${valor}`);
  }

  // Obter extrato de uma empresa
  getExtrato(empresaId: number, startDate?: Date, endDate?: Date,tipo?:string): Observable<Blob> {
    let params = new HttpParams();
    if (startDate) {
      const formattedStart = startDate.toISOString().split('T')[0];
      params = params.set('dataInicio', formattedStart);
    }
    if (endDate) {
      const formattedEnd = endDate.toISOString().split('T')[0];
      params = params.set('dataFim', formattedEnd);
    }

    params = params.set('tipoRelatorio', tipo?.toString() || '0');
    return this.http.get(`${this.apiUrl}/empresas/${empresaId}/relatorio-movimentacoes`, {
      params,
      responseType: 'blob'
    });
  }
}

