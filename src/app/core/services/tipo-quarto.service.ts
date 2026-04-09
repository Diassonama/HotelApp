import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { HttpClient } from '@angular/common/http';
import { TipoQuarto } from '../models/model';
import { environment } from '@env';


const hostname = window.location.hostname; // Exemplo: uala1.hotel.ao
const parts = hostname.split('.');

var domain = `https://${parts[0]}.ghotel.hospedyn.com`; // Exemplo: hotel.ao

//se o domain for localhost, use o environment.API_URL_BASE
if (parts[0] === 'localhost' || parts[0] === '127') {
  domain = "http://localhost:5055";
}

const fullUrl = `${domain}${environment.API_URL_PATH}`;
@Injectable({
  providedIn: 'root'
})
export class TipoQuartoService {

 // const fullUrl = `${environment.API_URL_BASE}${environment.API_URL_PATH}`;


  private apiUrl = `${fullUrl}/TiposApartamentos`; // Ajuste conforme sua API

  constructor(private http: HttpClient) { }

  getTiposQuarto(): Observable<TipoQuarto[]> {
    return this.http.get<TipoQuarto[]>(this.apiUrl);
  }

  getTipoQuarto(id: number): Observable<TipoQuarto> {
    return this.http.get<TipoQuarto>(`${this.apiUrl}/${id}`);
  }

  createTipoQuarto(tipoQuarto: TipoQuarto): Observable<TipoQuarto> {
    return this.http.post<TipoQuarto>(this.apiUrl, tipoQuarto);
  }

  updateTipoQuarto(tipoQuarto: TipoQuarto): Observable<TipoQuarto> {
    return this.http.put<TipoQuarto>(`${this.apiUrl}`, tipoQuarto);
  }

  deleteTipoQuarto(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`);
  }
}
