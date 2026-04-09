import { Injectable } from '@angular/core';
import { ApiService } from './api/api.service';

@Injectable({
  providedIn: 'root'
})
export class TaxTypeService {

  constructor(private api: ApiService) { }

  loadAll(params: any){
    return this.api.get('/TaxType', params);
    // return this.api.get('/employeeCards.json', params);
  }

  create(formContent: any){
    return this.api.post('/TaxType', formContent);
  }

/*   update(id:any, formContent: any){
    return this.api.update('/Bairro', id, formContent);
  } */
  update(formContent: any){
    return this.api.actualizar('/TaxType', formContent);
  }

  loadById(id: any) {
    return this.api.get(`/TaxType/${id}`);
  }

  delete(id: any) {
    return this.api.apagar('/TaxType' , id);
  }
}
