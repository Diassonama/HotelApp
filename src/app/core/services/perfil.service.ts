import { Injectable } from '@angular/core';
import { ApiService } from './api/api.service';

@Injectable({
  providedIn: 'root'
})
export class PerfilService {

  constructor(private api: ApiService) { }

  loadAll(params: any){
    return this.api.get('/Role', params);
    // return this.api.get('/employeeCards.json', params);
  }

  create(formContent: any){
    return this.api.post('/Role/Add', formContent);
  }

/*   update(id:any, formContent: any){
    return this.api.update('/Bairro', id, formContent);
  } */
  update(formContent: any){
    return this.api.actualizar('/Role/Update', formContent);
  }

  loadById(id: any) {
    return this.api.get(`/Role/${id}`);
  }

  delete(id: any) {
    return this.api.apagar('/Perfil' , id);
  }
}
