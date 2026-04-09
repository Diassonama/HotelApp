import { Injectable } from '@angular/core';
import { ApiService } from '.';

@Injectable({
  providedIn: 'root'
})
export class BancoService {

  constructor(private api: ApiService) { }

  loadAll(params: any){
    return this.api.get('/Banco', params);
    // return this.api.get('/employeeCards.json', params);
  }

  create(formContent: any){
    return this.api.post('/Banco', formContent);
  }

  update(formContent: any){
    return this.api.actualizar('/Banco', formContent);
  }

  loadById(id: any) {
    return this.api.get(`/Banco/${id}`);
  }
  delete(id: any) {
    return this.api.apagar('/Banco' , id);
  }
}
