import { Injectable } from '@angular/core';
import { ApiService } from './api/api.service';

@Injectable({
  providedIn: 'root'
})
export class MenuService {

  constructor(private api: ApiService) { }


  loadAll(params: any){
    console.log("florind");

    return this.api.get('/Menu', params);
    // return this.api.get('/employeeCards.json', params);
  }
  loadAcesso(params: any){
    return this.api.get(`/Menu/Accesso?id=${params}`);
    // return this.api.get('/employeeCards.json', params); Acesso?id=1
  }
  create(formContent: any){
    return this.api.post('/Menu/Add', formContent);
  }


  update(formContent: any){
    return this.api.actualizar('/Menu/Update', formContent);
  }

  loadById(id: any) {
    return this.api.get(`/Menu/${id}`);
  }
  delete(id: any) {
    return this.api.apagar(`/Menu`,id);
  }
  menuByRole(id: any) {
    return this.api.get(`/Menu/MenuByRole?perfil=${id}`);
  }
  HaveAccess(role: any, menu: any) {
    return this.api.get('/Menu/HaveAccess?path=' + menu + '&roleName=' + role);
  }
}
