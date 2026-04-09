import { Injectable } from '@angular/core';
import { ApiService } from '.';

@Injectable({
  providedIn: 'root'
})
export class SerialService {

  constructor(private api: ApiService) { }

  loadAll(params: any){
    return this.api.get('/Serial', params);
    // return this.api.get('/employeeCards.json', params);
  }

  create(formContent: any){
    return this.api.post('/Serial', formContent);
  }

/*   update(id:any, formContent: any){
    return this.api.update('/Bairro', id, formContent);
  } */
  update(formContent: any){
    return this.api.actualizar('/Serial', formContent);
  }

  loadById(id: any) {
    return this.api.get(`/Serial/${id}`);
  }

  delete(id: any) {
    return this.api.apagar('/Serial' , id);
  }
}

