import { Injectable } from '@angular/core';
import { ApiService } from '../api/api.service';

@Injectable({
  providedIn: 'root'
})
export class UsersService {

  constructor(private api: ApiService) { }

  loadAll(params: any){
    return this.api.get('/Usuario/getAll', params);
    // return this.api.get('/employeeCards.json', params);
  }

  create(formContent: any){
    return this.api.post('/Usuario/register', formContent);
  }

  update(id:any, formContent: any){
    return this.api.update('/Usuario', id, formContent);
  }
  actualizar(formContent: any){
    console.log(formContent);

    return this.api.actualizar('/Usuario/update', formContent);
  }
  updatePassword(formContent: any){
    return this.api.post('/Usuario/change-password', formContent);
  }

  loadById(id: any) {
    return this.api.get(`/Utilizadores/${id}`);
  }

}
