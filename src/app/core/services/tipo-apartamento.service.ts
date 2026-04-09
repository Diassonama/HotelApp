import { Injectable } from '@angular/core';
import { ApiService } from './api/api.service';
import { CrudGenericoService } from './api/crud-generico.service';
import { HttpClient } from '@angular/common/http';
import { TipoApartamento } from '../models';

@Injectable({
  providedIn: 'root'
})

export class TipoApartamentoService  extends CrudGenericoService<TipoApartamento, number> {
  constructor(protected http: HttpClient) {
    super( http, "TiposApartamentos");
  }
}

