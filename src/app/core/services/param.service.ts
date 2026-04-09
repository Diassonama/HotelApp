import { Injectable } from '@angular/core';
import { ApiService } from '.';

@Injectable({
  providedIn: 'root'
})
export class ParamService {

  constructor(private api: ApiService) { }

  loadAll(params: any){
    return this.api.get('/ConfiguracaoFiscal', params);
    // return this.api.get('/employeeCards.json', params);
  }
  user(params: any){
    return this.api.get('/Usuario/usuariologado', params);
    // return this.api.get('/employeeCards.json', params);
  }
  create(formContent: any){
    return this.api.post('/ConfiguracaoFiscal', formContent);
  }

  update(formContent: any){
    return this.api.actualizar('/ConfiguracaoFiscal/Update', formContent);
  }

  loadById(id: any) {
    return this.api.get(`/ConfiguracaoFiscal/${id}`);
  }
  delete(id: any) {
    return this.api.apagar('/ConfiguracaoFiscal' , id);
  }
}

