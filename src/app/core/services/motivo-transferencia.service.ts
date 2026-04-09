import { Injectable } from '@angular/core';
import { ApiService } from './api/api.service';
@Injectable({
  providedIn: 'root'
})
export class MotivoTransferenciaService {

  constructor(private api: ApiService) { }
 
   loadAll(params: any){
     return this.api.get('/MotivoTransferencia', params);
     // return this.api.get('/employeeCards.json', params);
   }
 
   create(formContent: any){
     return this.api.post('/MotivoTransferencia', formContent);
   }
 
   update(id:any, formContent: any){
     return this.api.update('/MotivoTransferencia', id, formContent);
   }
 
   loadById(id: any) {
     return this.api.get(`/MotivoTransferencia/${id}`);
   }
}
