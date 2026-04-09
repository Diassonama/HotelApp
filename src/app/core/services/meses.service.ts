import { Injectable } from '@angular/core';
import { ApiService } from '.';
@Injectable({
  providedIn: 'root'
})
export class MesesService {

  constructor(private api: ApiService) { }

  loadAll(params: any){
    return this.api.get('/Meses', params);
    // return this.api.get('/employeeCards.json', params);
  }

  create(formContent: any){
    return this.api.post('/Meses', formContent);
  }

  update(formContent: any){
    return this.api.actualizar('/Meses', formContent);
  }

  loadById(id: any) {
    return this.api.get(`/Meses/${id}`);
  }
}
