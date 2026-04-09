import { Injectable } from '@angular/core';
import { ApiService } from './api/api.service';

@Injectable({
  providedIn: 'root'
})
export class TipoProdutoService {

  constructor(private api: ApiService) { }

  loadAll(params: any){
    return this.api.get('/TiposProdutos', params);
    // return this.api.get('/employeeCards.json', params);
  }

  create(formContent: any){
    return this.api.post('/TiposProdutos', formContent);
  }

/*   update(id:any, formContent: any){
    return this.api.update('/Bairro', id, formContent);
  } */
  update(formContent: any){
    return this.api.actualizar('/TiposProdutos', formContent);
  }

  loadById(id: any) {
    return this.api.get(`/TiposProdutos/${id}`);
  }

  delete(id: any) {
    return this.api.apagar('/TiposProdutos' , id);
  }
}
