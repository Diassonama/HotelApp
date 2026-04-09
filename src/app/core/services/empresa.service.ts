import { Injectable } from '@angular/core';
import { ApiService } from './api/api.service';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { BaseService } from '@shared/baseService';

@Injectable({
  providedIn: 'root'
})
export class EmpresaService extends BaseService {

  constructor(protected modalService: NgbModal,private api: ApiService) {super(modalService); }

  loadAll(params: any){
    return this.api.get('/Empresa', params);
    // return this.api.get('/employeeCards.json', params);
  }
  filtro(params: any){
    return this.api.get('/Empresa/get-with-pagination', params);
    // return this.api.get('/employeeCards.json', params);
  }

  create(formContent: any){
    return this.api.post('/Empresa', formContent);
  }

  update(formContent: any){
    return this.api.actualizar('/Empresa',  formContent);
  }

  loadById(id: any) {
    return this.api.get(`/Empresa/${id}`);
  }
}
