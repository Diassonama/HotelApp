import { Injectable } from '@angular/core';
import { ApiService } from './api/api.service';

@Injectable({
  providedIn: 'root'
})
export class HospedagemService {

  constructor(private api: ApiService) { }

  loadAll(params: any){
    return this.api.get('/Hospedagens', params);
    // return this.api.get('/employeeCards.json', params);
  }

  create(formContent: any){
    return this.api.post('/Hospedagens', formContent);
  }

  update(formContent: any){
    return this.api.actualizar('/Hospedagens', formContent);
  }

  loadById(id: any) {
    return this.api.get(`/Hospedagens/${id}`);
  }

  // 🇦🇴 Método para obter apartamentos disponíveis para transferência
  getApartamentosDisponiveis() {
    return this.api.get('/Hospedagens/apartamentos-disponiveis');
  }
}

