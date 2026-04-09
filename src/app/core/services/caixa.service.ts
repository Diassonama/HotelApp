import { Injectable } from '@angular/core';
import { ApiService } from './api/api.service';

@Injectable({
  providedIn: 'root'
})
export class CaixaService {

  constructor(private api: ApiService) { }

  loadAll(params: any){
    return this.api.get('/Caixa/Get', params);
    // return this.api.get('/employeeCards.json', params);
  }
  caixaAtual(params: any){
    return this.api.get('/Caixa/CaixaAtual', params);
    // return this.api.get('/employeeCards.json', params);
  }

  caixaByDate(params: any){
    return this.api.get('/Caixa/CaixaByDate', params);
    // return this.api.get('/employeeCards.json', params);
  }

  create(formContent: any){
    return this.api.post('/Caixa/Add', formContent);
  }

  abrirCaixa(formContent: any){
    return this.api.post('/Caixa/Add', formContent);
  }

  update(formContent: any){
    return this.api.actualizar('/Caixa', formContent);
  }

  loadById(id: any) {
    return this.api.get(`/Caixa/${id}`);
  }
  delete(id: any) {
    return this.api.apagar('/Caixa/Add' , id);
  }
}
