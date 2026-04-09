import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from 'src/environments/environment';
import {
  EmpresaSaldo,
  EmpresaSaldoMovimento,
  AdicionarSaldoRequest,
  DebitarSaldoRequest,
  SaldoEmpresaResponse
} from '../models/empresa-saldo.model';

@Injectable({
  providedIn: 'root'
})
export class EmpresaSaldoService {
  private apiUrl = `${environment.apiUrl}/empresasaldo`;

  constructor(private http: HttpClient) {}

  // Obter saldo de uma empresa
  getSaldoByEmpresa(empresaId: number): Observable<EmpresaSaldo> {
    return this.http.get<EmpresaSaldo>(`${this.apiUrl}/empresa/${empresaId}`);
  }

  // Obter saldo atual de uma empresa
  getSaldoAtual(empresaId: number): Observable<SaldoEmpresaResponse> {
    return this.http.get<SaldoEmpresaResponse>(`${this.apiUrl}/empresa/${empresaId}/saldo`);
  }

  // Obter todos os saldos de empresas
  getAllSaldos(): Observable<EmpresaSaldo[]> {
    return this.http.get<EmpresaSaldo[]>(`${this.apiUrl}`);
  }

  // Adicionar saldo (crédito/adiantamento)
  adicionarSaldo(request: AdicionarSaldoRequest): Observable<any> {
    return this.http.post(`${this.apiUrl}/adicionar`, request);
  }

  // Debitar saldo (uso/pagamento)
  debitarSaldo(request: DebitarSaldoRequest): Observable<any> {
    return this.http.post(`${this.apiUrl}/debitar`, request);
  }

  // Obter movimentos de uma empresa
  getMovimentosByEmpresa(empresaId: number, startDate?: Date, endDate?: Date): Observable<EmpresaSaldoMovimento[]> {
    let params = new HttpParams();
    console.log('getMovimentosByEmpresa - empresaId:', empresaId);
    if (startDate) {
      params = params.set('startDate', startDate.toISOString());
    }
    if (endDate) {
      params = params.set('endDate', endDate.toISOString());
    }
  //  return this.http.get<EmpresaSaldoMovimento[]>(`${this.apiUrl}/empresa/${empresaId}/movimentacoes`, { params });
  }


  // Obter todos os movimentos
  getAllMovimentos(startDate?: Date, endDate?: Date): Observable<EmpresaSaldoMovimento[]> {
    let params = new HttpParams();
    if (startDate) {
      params = params.set('startDate', startDate.toISOString());
    }
    if (endDate) {
      params = params.set('endDate', endDate.toISOString());
    }
   // return this.http.get<EmpresaSaldoMovimento[]>(`${this.apiUrl}/EmpresaSaldo`, { params });
  }

  // Verificar se há saldo suficiente
  verificarSaldoSuficiente(empresaId: number, valor: number): Observable<boolean> {
    return this.http.get<boolean>(`${this.apiUrl}/empresa/${empresaId}/suficiente/${valor}`);
  }

  // Obter extrato de uma empresa
  getExtrato(empresaId: number, startDate?: Date, endDate?: Date): Observable<any> {
    let params = new HttpParams();
    if (startDate) {
      params = params.set('startDate', startDate.toISOString());
    }
    if (endDate) {
      params = params.set('endDate', endDate.toISOString());
    }
    return this.http.get(`${this.apiUrl}/empresa/${empresaId}/extrato`, { params });
  }
}
