import { Injectable } from '@angular/core';
import { Menu } from '../models';
import { HttpClient } from '@angular/common/http';
import { CrudGenericoService } from './api/crud-generico.service';


@Injectable({
  providedIn: 'root'
})
export class Menu2Service extends CrudGenericoService<Menu, number> {
  constructor(protected http: HttpClient) {
    super( http, "Menu");
  }
}

