import { Injectable } from '@angular/core';
import { ApiService } from './api/api.service';

@Injectable({
  providedIn: 'root'
})
export class MovimentoCaixaService {

  constructor(private api: ApiService) { }

  loadAll(params: any){
    return this.api.get('/Caixa/MovimentoCaixa', params);
    // return this.api.get('/employeeCards.json', params);
  }

  create(formContent: any){
    return this.api.post('/MovimentosCaixa', formContent);
  }

/*   update(id:any, formContent: any){
    return this.api.update('/Classes', id, formContent);
  } */
  update(formContent: any){
    return this.api.actualizar('/MovimentosCaixa', formContent);
  }

  loadById(id: any) {
    return this.api.get(`/MovimentosCaixa/${id}`);
  }

  delete(id: any) {
    return this.api.delete('/MovimentosCaixa' , id);
  }

}
