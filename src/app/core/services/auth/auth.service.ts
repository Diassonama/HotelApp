import { CONSTS } from './../../../shared/const';
import { EventEmitter, Injectable, Output } from '@angular/core';
import { BehaviorSubject, Observable, ReplaySubject, Subject } from 'rxjs';
import { Router } from '@angular/router';
import { ApiService } from '../api/api.service';
import { User, usuariologado } from '../../models/users';
import { UserToken } from '../../models/userToken';
import { map, take } from 'rxjs/operators';
import { MenuService } from '../menu.service';
import { Menu } from '../../models';


import { environment } from '@env';
import { HttpBackend, HttpClient, HttpHeaders } from '@angular/common/http';
const httpOptions = {
  headers: new HttpHeaders({ 'Content-Type': 'application/json' })
};

const hostname = window.location.hostname; // Exemplo: uala1.hotel.ao
const parts = hostname.split('.');

var domain = `https://${parts[0]}.ghotel.hospedyn.com`; // Exemplo: hotel.ao

if (parts[0] === 'localhost' || parts[0] === '127') {
  domain = "http://localhost:5055";
}

const fullUrl = `${domain}${environment.API_URL_PATH}`;

//const fullUrl = `${environment.API_URL_BASE}${environment.API_URL_PATH}`;
const fullUrlRecibo = `${environment.API_RECIBO_URL_BASE}${environment.API_URL_PATH}`;

@Injectable({
  providedIn: 'root'
})
export class AuthService {

  private loggedIn: BehaviorSubject<boolean> = new BehaviorSubject<boolean>(false);
  private currentUserSource = new ReplaySubject<User>(1);
  public currentUser$ = this.currentUserSource.asObservable();
  userRoutes: any [] = [];

  get isLoggedIn() {
    return this.loggedIn.asObservable();
  }
  private _updatemenu = new Subject<void>();
  get updatemenu() {
    return this._updatemenu;
  }

  constructor(private handler: HttpBackend,private api: ApiService,
    private router: Router,
    private menuService: MenuService
  ) {}

  login1(user: User) {
    if (user.Utilizador !== '' && user.Senha !== '' ) {
      this.loggedIn.next(true);
      this.router.navigate(['/']);
    }
  }

/*   login(data: any): Observable<UserToken> {
    const newHttpClient = new HttpClient(this.handler);
    var retorno = newHttpClient.post<any>(environment.API_URL_BASE  + '/api/Usuario/Login', data, httpOptions);
      this.loggedIn.next(true);
      this.router.navigate(['/']);
       if (retorno) {
       // console.log(retorno);
        this.setCurrentUser(retorno)
      }
    return retorno;
  } */
  login(data: any): Observable<UserToken> {
    const newHttpClient = new HttpClient(this.handler);
    return newHttpClient.post<UserToken>(`${fullUrl}/Usuario/Login`, data, httpOptions)
      .pipe(
        map((response: UserToken) => {
          // Armazene o token antes de fazer qualquer navegação
          this.storeUserToken(
            response.accessToken,
            response.role,
            response.usuario,
             '0', //response.prazo,
             '0', //response.contador,
            response.id
          );
          this.loggedIn.next(true);
          this.setCurrentUser(response);

          this.loadMenu(response.role).subscribe(() => {
            this.router.navigate(['/']); // Redirecionar para a página inicial ou outra rota
          });
          return response;
        })
      );
  }


 /*  loadMenu(role : any){
    this.menuService.menuByRole(role).subscribe((res: any) => {
         this.userRoutes =  res.data;
         console.log(res.data);

         this.updatemenu.next();
     })
  } */

  loadMenu(role: any): Observable<any> {
    return this.menuService.menuByRole(role).pipe(
      map((res: any) => {
        this.userRoutes = res.data;
        this.updatemenu.next(); // Notifique outros componentes
        return res.data;
      })
    );
  }

  logout() {
    this.loggedIn.next(false);
    this.router.navigate(['/login']);
  }

  obfuscatingData(contsntValue: any): string{
    return btoa(contsntValue);
  }

  revelObfuscatingData(contsntValue: string): string{
    return atob(contsntValue);
  }


  storeUserToken(token: string, permitionRole: string, utilizador: string, prazo: string, contador: string, IdFunc: string) {
  //  this.loadMenu(permitionRole);
    localStorage.setItem(CONSTS.USER_TOKEN, this.obfuscatingData(token) );
    localStorage.setItem(CONSTS.USER_PERMITION_LABEL, this.obfuscatingData(permitionRole.toUpperCase()));
    localStorage.setItem(CONSTS.USER_NAME, utilizador);
    localStorage.setItem(CONSTS.PRAZO, prazo);
    localStorage.setItem(CONSTS.CONTADOR, contador);
    localStorage.setItem('Id', IdFunc);
  }

  loadUserToken() {
    const content: string | any = localStorage.getItem(CONSTS.USER_TOKEN);
    return this.revelObfuscatingData(content);
  }
 loadMenuUser(){
    return  this.userRoutes ;

 }
  loadUserPermition() {
    return localStorage.getItem(CONSTS.USER_PERMITION_LABEL);
  }

  loadUserName() {
    return localStorage.getItem(CONSTS.USER_NAME);
  }

  getUserId(){
    return localStorage.getItem('Id');
  }

  clearUserToken() {
    localStorage.removeItem(CONSTS.USER_TOKEN);
    localStorage.removeItem(CONSTS.USER_PERMITION_LABEL);
    localStorage.removeItem(CONSTS.USER_NAME);
    localStorage.clear();
  }

  getCurrentUserData(): Observable<User[]> {
    return this.api.get<User>('/Usuario/usuariologado');
  }

  getUsuariologado(): Observable<usuariologado[]> {
    return this.api.get<usuariologado>('/Usuario/usuariologado');
  }

  public setCurrentUser(user: any) {
  //  localStorage.setItem('user', JSON.stringify(user));
    this.currentUserSource.next(user);
  }

/*   isTokenValid(token: string): boolean {
    try {
      const decoded: any = jwt_decode(token);
      const currentTime = Date.now() / 1000; // em segundos
      return decoded.exp > currentTime; // Expiração válida
    } catch (e) {
      return false; // Token inválido
    }
  } */

  hasLogedUser(): boolean {
    const token = this.loadUserToken();

    if (token) {
      return true;
    }
    this.logout();
    return false;
  }


}


