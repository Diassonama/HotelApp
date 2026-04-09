import { Injectable } from '@angular/core';
import { ApiService } from './api/api.service';

@Injectable({
  providedIn: 'root'
})
export class AlunoFilhacaoService {

  constructor(private api: ApiService) { }

  loadAll(params: any){
    return this.api.get('/alunoFilhacao', params);
    // return this.api.get('/employeeCards.json', params);
  }

  create(formContent: any){
    return this.api.post('/alunoFilhacao', formContent);
  }

  update(formContent: any){
    return this.api.actualizar('/alunoFilhacao', formContent);
  }

  loadById(id: any) {
    return this.api.get(`/alunoFilhacao/${id}`);
  }
}
