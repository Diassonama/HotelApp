import { Injectable } from '@angular/core';
import { ApiService } from './api/api.service';

@Injectable({
  providedIn: 'root'
})
export class CursoService {

  constructor(private api: ApiService) { }

  loadAll(params: any){
    return this.api.get('/Curso', params);
    // return this.api.get('/employeeCards.json', params);
  }

  create(formContent: any){
    return this.api.post('/Curso', formContent);
  }

  update(formContent: any){
    return this.api.actualizar('/Curso', formContent);
  }

  loadById(id: any) {
    return this.api.get(`/Curso/${id}`);
  }
  delete(id: any) {
    return this.api.apagar('/Curso' , id);
  }
}
