import { Injectable } from '@angular/core';
import { ApiService } from './api/api.service';

@Injectable({
  providedIn: 'root'
})
export class PontoVendaService {

  constructor(private api: ApiService) { }

  loadAll(params?: any) {
    return this.api.get('/PontoDeVenda', params || {});
  }

  loadById(id: number) {
    return this.api.get(`/PontoDeVenda/${id}`);
  }

  loadProdutos(pontoVendaId: number) {
    return this.api.get(`/Produto`, { pontoVendaId });
  }
}
