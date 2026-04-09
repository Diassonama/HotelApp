import { Injectable } from '@angular/core';
import { HttpInterceptor, HttpRequest, HttpHandler, HttpEvent, HttpErrorResponse } from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { Router } from '@angular/router';
import { AuthService } from '../services/auth/auth.service';
import { ToastrService } from 'ngx-toastr';

@Injectable()
export class TokenExpInterceptor implements HttpInterceptor {
  constructor(private router: Router, private authSrvc: AuthService, private toastr: ToastrService) {}

  intercept(req: HttpRequest<any>, next: HttpHandler): Observable<HttpEvent<any>> {
    const token = this.authSrvc.loadUserToken(); // Obtenha o token do localStorage

    // Adiciona o token ao cabeçalho, se disponível
    const clonedRequest = token
      ? req.clone({
          setHeaders: {
            Authorization: `Bearer ${token}`,
          },
        })
      : req;

    // Manipula a requisição e captura erros
    return next.handle(clonedRequest).pipe(
      catchError((error: HttpErrorResponse) => {
        if (error.status === 401) {
          this.toastr.warning('Usuário não Autorizado ou token Expirado');
          // Redireciona para a página de login
          this.authSrvc.clearUserToken();
          this.router.navigate(['/login']);
        }
        return throwError(error); // Propaga o erro para outros handlers
      })
    );
  }
}
