import { Injectable } from '@angular/core';
import { ApiService } from './api/api.service';
import { BuscaDiariaRequest } from '../models';

@Injectable({
  providedIn: 'root'
})
export class TipoHospedagemService {

  constructor(private api: ApiService) { }

  loadAll(params: any){
    return this.api.get('/TipoHospedagem', params);
    // return this.api.get('/employeeCards.json', params);
  }

  create(formContent: any){
    return this.api.post('/TipoHospedagem', formContent);
  }

  update(id:any, formContent: any){
    return this.api.update('/TipoHospedagem', id, formContent);
  }

   atualizar(formContent: any){
    return this.api.actualizar('/TipoHospedagem',formContent);
  }

  //ipoHospedagem/buscar-diaria?tipoApartamento=4&dias=2&tipoHospedagem=DIARIA&hora=1
  buscardiaria(id: BuscaDiariaRequest) {
    return this.api.get(`/TipoHospedagem/buscar-diaria?tipoApartamento=${id.tipoApartamento}&numeroDeHospedes=${id.numeroDeHospedes}&tipoHospedagem=${id.tipoHospedagem}&hora=${id.hora}`);
  }


  loadById(id: any) {
    return this.api.get(`/TipoHospedagem/${id}`);
  }
}

