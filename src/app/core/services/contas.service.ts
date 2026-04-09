import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import {
  ContaPagar,
  ContaReceber,
  CriarContaPagarRequest,
  CriarContaReceberRequest,
  PagarContaPagarRequest,
  PagarContaReceberRequest
} from '../models/contas.model';

@Injectable({
  providedIn: 'root'
})
export class ContasService {
  private apiUrl = `${environment.API_URL_BASE}${environment.API_URL_PATH}/Contas`;

  constructor(private http: HttpClient) {}

  // ==================== CONTAS A PAGAR ====================

  criarContaPagar(request: CriarContaPagarRequest): Observable<any> {
    return this.http.post(`${this.apiUrl}/pagar`, request);
  }

  listarContasPagarPendentes(): Observable<any> {
    return this.http.get(`${this.apiUrl}/pagar/pendentes`);
  }

  pagarContaPagar(id: number, request: PagarContaPagarRequest): Observable<any> {
    return this.http.post(`${this.apiUrl}/pagar/${id}/pagamento`, request);
  }

  getContaPagar(id: number): Observable<ContaPagar> {
    return this.http.get<ContaPagar>(`${this.apiUrl}/pagar/${id}`);
  }

  // ==================== CONTAS A RECEBER ====================

  criarContaReceber(request: CriarContaReceberRequest): Observable<any> {
    return this.http.post(`${this.apiUrl}/receber`, request);
  }

  listarContasReceberEmpresa(empresaId: number): Observable<any> {
    return this.http.get(`${this.apiUrl}/receber/empresa/${empresaId}`);
  }

  buscarContaReceberPorCheckin(checkinId: number): Observable<any> {
    return this.http.get(`${this.apiUrl}/receber/checkin/${checkinId}`);
  }

  pagarContaReceber(id: number, request: PagarContaReceberRequest): Observable<any> {
    return this.http.post(`${this.apiUrl}/receber/${id}/pagamento`, request);
  }

  getContaReceber(id: number): Observable<ContaReceber> {
    return this.http.get<ContaReceber>(`${this.apiUrl}/receber/${id}`);
  }
}
