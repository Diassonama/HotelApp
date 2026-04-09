import { Injectable } from '@angular/core';
import { ApiService } from './api/api.service';

@Injectable({
  providedIn: 'root'
})
export class GrupoCaixaService {

  constructor(private api: ApiService) { }

  loadAll(params: any){
    return this.api.get('/GrupoCaixa', params);
    // return this.api.get('/employeeCards.json', params);
  }

  create(formContent: any){
    return this.api.post('/GrupoCaixa', formContent);
  }

/*   update(id:any, formContent: any){
    return this.api.update('/Bairro', id, formContent);
  } */
  update(formContent: any){
    return this.api.actualizar('/GrupoCaixa', formContent);
  }

  loadById(id: any) {
    return this.api.get(`/GrupoCaixa/${id}`);
  }

  delete(id: any) {
    return this.api.apagar('/GrupoCaixa' , id);
  }
}
