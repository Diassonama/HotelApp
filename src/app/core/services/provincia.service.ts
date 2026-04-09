import { Injectable } from '@angular/core';
import { ApiService } from './api/api.service';

@Injectable({
  providedIn: 'root'
})
export class ProvinciaService {

  constructor(private api: ApiService) { }

  loadAll(params: any){
    return this.api.get('/Provincia', params);
    // return this.api.get('/employeeCards.json', params);
  }

  create(formContent: any){
    return this.api.post('/Provincia', formContent);
  }

  update(formContent: any){
    return this.api.actualizar('/Provincia', formContent);
  }

  loadById(id: any) {
    return this.api.get(`/Provincia/${id}`);
  }
}
