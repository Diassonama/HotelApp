import { Injectable } from '@angular/core';
import { ApiService } from './api/api.service';

@Injectable({
  providedIn: 'root'
})
export class MotivoViagemService {

  constructor(private api: ApiService) { }

  loadAll(params: any){
    return this.api.get('/MotivoViagem', params);
    // return this.api.get('/employeeCards.json', params);
  }

  create(formContent: any){
    return this.api.post('/MotivoViagem', formContent);
  }

  update(id:any, formContent: any){
    return this.api.update('/MotivoViagem', id, formContent);
  }

  loadById(id: any) {
    return this.api.get(`/MotivoViagem/${id}`);
  }
}
