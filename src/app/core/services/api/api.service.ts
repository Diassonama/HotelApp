import { HttpClient, HttpErrorResponse, HttpParams } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable, of, throwError } from 'rxjs';
import { environment } from '@env';
import { catchError } from 'rxjs/operators';


const hostname = window.location.hostname; // Exemplo: uala1.hotel.ao
const parts = hostname.split('.');

var domain = `https://${parts[0]}.ghotel.hospedyn.com`; // Exemplo: hotel.ao

//se o domain for localhost, use o environment.API_URL_BASE
if (parts[0] === 'localhost' || parts[0] === '127') {
  domain = "http://localhost:5055";
}

const fullUrl = `${domain}${environment.API_URL_PATH}`;

//const fullUrl = `${environment.API_URL_BASE}${environment.API_URL_PATH}`;
const fullUrlRecibo = `${environment.API_RECIBO_URL_BASE}${environment.API_URL_PATH}`;

// Log para debug da configuração da URL console.log('===== CONFIGURAÇÃO API SERVICE =====');
console.log('API_URL_BASE:', environment.API_URL_BASE);
console.log('API_URL_PATH:', environment.API_URL_PATH);
console.log('fullUrl construída:', fullUrl);
console.log('=====================================');



@Injectable({
  providedIn: 'root'
})



export class ApiService {

  constructor(private http: HttpClient) { }

  

  public handleError2<T>(operation = 'operation', result?: T) {
    return (error: any): Observable<T> => {

      // TODO: send the error to remote logging infrastructure
      console.error(error); // log to console instead


      return of(result as T);
    };
  }





  private handleError(error: HttpErrorResponse) {
    let errorMessage = 'Erro desconhecido!';
    console.log(error);

    // Verifique se error.error existe e é um objeto
    if (error.error && typeof error.error === 'object') {
      // Se o backend retornar um objeto com "message" e "errors"
      if (error.error.message) {
        errorMessage = error.error.message;  // Mensagem principal de erro
      }

      // Se existir um array de erros dentro de "errors"
      if (error.error.errors && Array.isArray(error.error.errors)) {
        errorMessage += '\n' + error.error.errors.join('\n'); // Concatena erros
      }
    } else if (error.error && typeof error.error === 'string') {
      // Se error.error for uma string, use-a diretamente
      errorMessage = error.error;
    } else {
      // Mensagem de erro geral (ex.: problema de conexão ou erro inesperado)
      errorMessage = `Erro: ${error.status} - ${error.statusText}`;
    }
// Caso não haja nada disso, usamos o status e statusText para detalhar o erro
if (error.status && error.statusText) {
  errorMessage = `Erro: ${error.status} - ${error.statusText}`;
}
    // Log da mensagem de erro para depuração
    console.error('Erro retornado do backend:', errorMessage);

    // Retorna um objeto de erro mais detalhado
   // return throwError(() => new Error(errorMessage));
   return throwError(new Error(errorMessage));
  }

  private handleError6788(error: HttpErrorResponse) {
    let errorMessage = 'Erro desconhecido!';

    // Verifique se a resposta tem um status
    if (error.status) {
      // Se o backend retornar um objeto com "message" e "errors"
      if (error.error && typeof error.error === 'object') {
        if (error.error.message) {
          errorMessage = error.error.message;
        }

        if (error.error.errors && Array.isArray(error.error.errors)) {
          errorMessage += '\n' + error.error.errors.join('\n'); // Concatena erros
        }
      } else if (typeof error.error === 'string') {
        // Se error.error for uma string
        errorMessage = error.error;
      } else {
        // Mensagem de erro geral (ex.: problema de conexão ou erro inesperado)
        errorMessage = `Erro: ${error.status} - ${error.statusText}`;
      }
    } else {
      // Se error.status não estiver presente, exiba um erro geral de rede
      errorMessage = 'Erro de rede ou resposta inválida.';
    }

    // Retorna o erro para o fluxo da requisição
    return throwError(errorMessage);  // Lança a mensagem de erro
  }




  get<T>(endPoint: string, params:any = {}): Observable<T[]> {
    // Support easy query params for GET requests
    var httpParams: any = new HttpParams();

    if (params) {
      for (let k in params) {
        httpParams = httpParams.set(k, params[k]);
      }
      params = httpParams;
    }
    return this.http.get<T[]>(`${fullUrl}${endPoint}`, { params });
  }

  visualizarRecibo<T>(endPoint: string, params:any = {}): Observable<T[]> {
    // Support easy query params for GET requests
    var httpParams: any = new HttpParams();
    if (params) {
      for (let k in params) {
        httpParams = httpParams.set(k, params[k]);
      }
      params = httpParams;
    }
    return this.http.get<T[]>(`${fullUrlRecibo}${endPoint}`, { params });
  }

  post<T>(endPoint: string, data: any, opts = {}, message = ''): Observable<T> {
        const url = `${fullUrl}${endPoint}`;
    console.log('===== API SERVICE POST =====');
    console.log('Endpoint recebido:', endPoint);
    console.log('URL base (fullUrl):', fullUrl);
    console.log('URL completa sendo requisitada:', url);
    console.log('Método HTTP: POST');
    console.log('Dados sendo enviados:', data);
    console.log('JSON dos dados:', JSON.stringify(data, null, 2));
    console.log('Headers:', opts);
    console.log('============================');

    // Garantir que o Content-Type esteja correto
    const headers = {
      'Content-Type': 'application/json',
      ...opts
    };

    return this.http.post<T>(url, data, { headers }).pipe(catchError(this.handleError));
  }

  update<T>(endPoint: string,id: string, data: any): Observable<T> {
    const url = `${fullUrl}${endPoint}/${id}`;
    console.log('===== API SERVICE UPDATE =====');
    console.log('Endpoint recebido:', endPoint);
    console.log('ID recebido:', id);
    console.log('URL base (fullUrl):', fullUrl);
    console.log('URL completa sendo requisitada:', url);
    console.log('Método HTTP: PUT');
    console.log('Dados sendo enviados:', data);
    console.log('JSON dos dados:', JSON.stringify(data, null, 2));
    console.log('==============================');
    return this.http.put<T>(url, data);
  }

  actualizar<T>(endPoint: string, data: any): Observable<T> {
    const url = `${fullUrl}${endPoint}`;
    console.log('===== API SERVICE ACTUALIZAR =====');
    console.log('Endpoint recebido:', endPoint);
    console.log('URL base (fullUrl):', fullUrl);
    console.log('URL completa sendo requisitada:', url);
    console.log('Método HTTP: PUT');
    console.log('Dados sendo enviados:', data);
    console.log('JSON dos dados:', JSON.stringify(data, null, 2));
    console.log('==================================');
    return this.http.put<T>(url, data).pipe(catchError(this.handleError));
  }

  delete<T>( endPoint: string, id: string): Observable<T> {
    const url = `${fullUrl}${endPoint}/${id}`;
    return this.http.delete<T>(url)
  }
  apagar<T>( endPoint: string, id: string): Observable<T> {
    const url = `${fullUrl}${endPoint}?id=${id}`;
    return this.http.delete<T>(url)
  }
  public log(message: string) {
    console.log(message);
  }
}
