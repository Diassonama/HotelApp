import { Injectable } from '@angular/core';
import { ApiService } from './api/api.service';

@Injectable({
  providedIn: 'root'
})
export class BairroService {

  constructor(private api: ApiService) { }

  loadAll(params: any){
    return this.api.get('/Bairros', params);
    // return this.api.get('/employeeCards.json', params);
  }

  create(formContent: any){
    return this.api.post('/Bairros', formContent);
  }

/*   update(id:any, formContent: any){
    return this.api.update('/Bairro', id, formContent);
  } */
  update(formContent: any){
    return this.api.actualizar('/Bairros', formContent);
  }

  loadById(id: any) {
    return this.api.get(`/Bairros/${id}`);
  }

  delete(id: any) {
    return this.api.apagar('/Bairros' , id);
  }
}
