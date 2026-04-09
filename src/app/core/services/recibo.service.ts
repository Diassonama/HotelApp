import { Injectable,inject } from '@angular/core';
import { ApiService } from './api/api.service';
import { Observable } from 'rxjs';
import { HttpClient, HttpParams } from '@angular/common/http';
import { EnviarDocumentoEmailRequest } from '@core/models';


export interface PeriodoFiltro {
  dataInicio?: string | Date;
  dataFim?: string | Date;
}
@Injectable({
  providedIn: 'root'
})
export class ReciboService {

  constructor() { }
  private readonly http = inject(HttpClient);
   private readonly apiUrl = 'http://localhost:5055/api/Recibo';


  obterReciboPdf(checkinId: number): Observable<Blob> {
    return this.http.get(`${this.apiUrl}/checkout/${checkinId}/download`, {
      responseType: 'blob'
    });
  }

  obterNotaHospedagemPdf(checkinId: number): Observable<Blob> {
    return this.http.get(`${this.apiUrl}/nota-hospedagem/${checkinId}/download`, {
      responseType: 'blob'
    });
  }

  abrirRecibo(checkinId: number): void {
    this.obterReciboPdf(checkinId).subscribe({
      next: (blob) => this.abrirBlob(blob),
      error: (error) => console.error('Erro ao abrir recibo', error)
    });
  }

  enviarReciboNotaViaEmail(checkin: any, param: EnviarDocumentoEmailRequest) {
    return this.http.post(`${this.apiUrl}/checkout/${checkin}/enviar-email`, param);
  }

  abrirNotaHospedagem(checkinId: number): void {
    this.obterNotaHospedagemPdf(checkinId).subscribe({
      next: (blob) => this.abrirBlob(blob),
      error: (error) => console.error('Erro ao abrir nota de hospedagem', error)
    });
  }

   abrirHistorico(): void {
    this.obterHistoricoPdf().subscribe({
      next: (blob) => this.abrirBlob(blob),
      error: (error) => console.error('Erro ao abrir historico', error)
    });
  }

  baixarRecibo(checkinId: number): void {
    this.obterReciboPdf(checkinId).subscribe({
      next: (blob) => this.baixarBlob(blob, `Recibo_Checkin_${checkinId}.pdf`),
      error: (error) => console.error('Erro ao baixar recibo', error)
    });
  }

  baixarNotaHospedagem(checkinId: number): void {
    this.obterNotaHospedagemPdf(checkinId).subscribe({
      next: (blob) => this.baixarBlob(blob, `Nota_Hospedagem_Checkin_${checkinId}.pdf`),
      error: (error) => console.error('Erro ao baixar nota de hospedagem', error)
    });
  }


  // ==========
  // RELATORIOS
  // ==========
  obterHistoricoPdf(): Observable<Blob> {
    return this.http.get(`${this.apiUrl}/historico/download`, {
      responseType: 'blob'
    });
  }

  obterGovernancaArrumacaoPdf(): Observable<Blob> {
    return this.http.get(`${this.apiUrl}/governanca-arrumacao/download`, {
      responseType: 'blob'
    });
  }

  obterVistoriaQuartosPdf(): Observable<Blob> {
    return this.http.get(`${this.apiUrl}/vistoria-quartos/download`, {
      responseType: 'blob'
    });
  }
abrirVistoriaQuartos(): void {
  this.obterVistoriaQuartosPdf().subscribe({
    next: (blob) => this.abrirBlob(blob),
    error: (error) => console.error('Erro ao abrir vistoria de quartos', error)
  });
}

baixarVistoriaQuartos(): void {
  this.obterVistoriaQuartosPdf().subscribe({
    next: (blob) => this.baixarBlob(blob, this.nomeComData('Vistoria_Quartos')),
    error: (error) => console.error('Erro ao baixar vistoria de quartos', error)
  });
}
  obterMovimentoDiarioPdf(filtro?: PeriodoFiltro): Observable<Blob> {
    const params = this.buildPeriodoParams(filtro);
    return this.http.get(`${this.apiUrl}/movimento-diario/download`, {
      params,
      responseType: 'blob'
    });
  }

  obterMovimentoCaixaPdf(filtro?: PeriodoFiltro): Observable<Blob> {
    const params = this.buildPeriodoParams(filtro);
    return this.http.get(`${this.apiUrl}/movimento-caixa/download`, {
      params,
      responseType: 'blob'
    });
  }
  private buildPeriodoParams(filtro?: PeriodoFiltro): HttpParams {
    let params = new HttpParams();

    if (filtro?.dataInicio) {
      params = params.set('dataInicio', this.formatDate(filtro.dataInicio));
    }

    if (filtro?.dataFim) {
      params = params.set('dataFim', this.formatDate(filtro.dataFim));
    }

    return params;
  }

    private formatDate(value: string | Date): string {
    if (typeof value === 'string') return value;
    const y = value.getFullYear();
    const m = String(value.getMonth() + 1).padStart(2, '0');
    const d = String(value.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
  }

  private nomeComData(prefixo: string): string {
    const agora = new Date();
    const y = agora.getFullYear();
    const m = String(agora.getMonth() + 1).padStart(2, '0');
    const d = String(agora.getDate()).padStart(2, '0');
    const hh = String(agora.getHours()).padStart(2, '0');
    const mm = String(agora.getMinutes()).padStart(2, '0');
    return `${prefixo}_${y}${m}${d}_${hh}${mm}.pdf`;
  }


  private abrirBlob(blob: Blob): void {
    const url = URL.createObjectURL(blob);
    window.open(url, '_blank');

    setTimeout(() => {
      URL.revokeObjectURL(url);
    }, 1000);
  }

  private baixarBlob(blob: Blob, fileName: string): void {
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');

    anchor.href = url;
    anchor.download = fileName;
    anchor.click();

    URL.revokeObjectURL(url);
  }


}
