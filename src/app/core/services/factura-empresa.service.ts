import { Injectable } from '@angular/core';
import { ApiService } from './api/api.service';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';

@Injectable({
  providedIn: 'root'
})
export class FacturaEmpresaService {

  constructor(protected modalService: NgbModal,private api: ApiService) {}

  loadAll(params: any){
    return this.api.get('/FacturaEmpresa', params);
    // return this.api.get('/employeeCards.json', params);
  }
  filtro(params: any){
    return this.api.get('/FacturaEmpresa/get-with-pagination', params);
    // return this.api.get('/employeeCards.json', params);
  }

  create(formContent: any){
    return this.api.post('/FacturaEmpresa', formContent);
  }

  update(formContent: any){
    return this.api.actualizar('/FacturaEmpresa',  formContent);
  }

  loadById(id: any) {
    return this.api.get(`/FacturaEmpresa/${id}`);
  }

  loadByCheckinId(id: any) {
    return this.api.get(`/FacturaEmpresa/CheckinId/${id}`);
  }
  loadByEmpresaId(id: any) {
    return this.api.get(`/FacturaEmpresa/EmpresaId/${id}`);
  }

  empresasComDividas(params: any){
    return this.api.get('/FacturaEmpresa/EmpresasComDividas', params);
  }

  detalhesDeDividasEmpresa(params: any){
    console.log(params);

    return this.api.get('/FacturaEmpresa/DetalhesDeDividasEmpresaV2', params);
  }


}
