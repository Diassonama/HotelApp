import { Injectable } from '@angular/core';
import { ApiService } from '.';

@Injectable({
  providedIn: 'root'
})
export class NivelEnsinoService {

  constructor(private api: ApiService) { }

  loadAll(params: any){
    return this.api.get('/NivelEnsino', params);
    // return this.api.get('/employeeCards.json', params);
  }

  create(formContent: any){
    return this.api.post('/NivelEnsino', formContent);
  }

  update(formContent: any){
    return this.api.actualizar('/NivelEnsino', formContent);
  }

  loadById(id: any) {
    return this.api.get(`/NivelEnsino/${id}`);
  }
}
