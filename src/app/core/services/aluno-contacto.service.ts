import { Injectable } from '@angular/core';
import { ApiService } from './api/api.service';

@Injectable({
  providedIn: 'root'
})
export class AlunoContactoService {

  constructor(private api: ApiService) { }

  loadAll(params: any){
    return this.api.get('/alunoContacto', params);
    // return this.api.get('/employeeCards.json', params);
  }

  create(formContent: any){
    return this.api.post('/alunoContacto', formContent);
  }

  update(id:any, formContent: any){
    return this.api.update('/alunoContacto', id, formContent);
  }

  actualizar(formContent: any){
    return this.api.actualizar('/alunoContacto', formContent);
  }

  loadById(id: any) {
    return this.api.get(`/alunoContacto/${id}`);
  }
  loadByIdAluno(id: any) {
    return this.api.get(`/alunoContacto/aluno/${id}`);
  }
}
