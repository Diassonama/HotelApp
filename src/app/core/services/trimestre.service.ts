import { Injectable } from '@angular/core';
import { ApiService } from './api/api.service';

@Injectable({
  providedIn: 'root'
})
export class TrimestreService {

  constructor(private api: ApiService) { }

  loadAll(params: any){
    return this.api.get('/Trimestre', params);
    // return this.api.get('/employeeCards.json', params);
  }

  create(formContent: any){
    return this.api.post('/Trimestre', formContent);
  }

/*   update(id:any, formContent: any){
    return this.api.update('/Bairro', id, formContent);
  } */
  update(formContent: any){
    return this.api.actualizar('/Trimestre', formContent);
  }

  loadById(id: any) {
    return this.api.get(`/Trimestre/${id}`);
  }

  delete(id: any) {
    return this.api.apagar('/Trimestre' , id);
  }
}
