import { Injectable } from '@angular/core';
import { ApiService } from './api/api.service';

@Injectable({
  providedIn: 'root'
})
export class PagamentosService {
  private dadosPagamento: any = null;

  constructor(private api: ApiService) { }

  loadAll(params: any){
    return this.api.get('/Pagamento', params);
    // return this.api.get('/employeeCards.json', params);
  }

  create(formContent: any){
    return this.api.post('/Pagamento', formContent);
  }

  update(formContent: any){
    return this.api.actualizar('/Pagamento', formContent);
  }

  loadById(id: any) {
    return this.api.get(`/Pagamento/${id}`);
  }

  loadByCheckinId(id: any) {
    return this.api.get(`/Pagamento/checkin/${id}`);
  }
  anularPagamento(id: any) {
    return this.api.get(`/Pagamento/AnularPagamento?id=${id}`);
  }
  delete(id: any) {
    return this.api.apagar('/Pagamento' , id);
  }

  // Armazena os dados do formulário de pagamento
  setDadosPagamento(dados: any) {
    this.dadosPagamento = dados;
  }

  // Recupera os dados do formulário de pagamento
  getDadosPagamento() {
    return this.dadosPagamento;
  }

  // Limpa os dados após o uso
  limparDadosPagamento() {
    this.dadosPagamento = null;
  }
}


