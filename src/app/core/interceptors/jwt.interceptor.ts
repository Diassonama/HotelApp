import { Injectable } from '@angular/core';
import {
  HttpRequest,
  HttpHandler,
  HttpEvent,
  HttpInterceptor,
  HttpResponse,
  HttpErrorResponse,
} from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { Router } from '@angular/router';
import { AuthService } from '../services/auth/auth.service';
import { catchError, map } from 'rxjs/operators';
import Swal, { SweetAlertIcon } from 'sweetalert2';
import { ToastrService } from 'ngx-toastr';
@Injectable()
export class JwtInterceptor implements HttpInterceptor {
  constructor(
    private router: Router,
    private authSrvc: AuthService,
    private toastr: ToastrService
  ) {}

  intercept(
    request: HttpRequest<any>,
    next: HttpHandler
  ): Observable<HttpEvent<any>> {
    // this.toastr.warning('Resource not found');
    const token = this.authSrvc.loadUserToken();

    if (!token) {
      console.warn('Token não disponível. Requisição sem autenticação.');
      return next.handle(request); // Continue sem adicionar o cabeçalho
    }

    if (!this.isTokenValid(token)) {
      console.warn('Token expirado ou inválido. Redirecionando para login.');
      this.authSrvc.logout();
      return next.handle(request); // Continue, mas sem autenticação
    }

    if (token) {
      request = request.clone({
        setHeaders: {
          Authorization: `Bearer ${token}`,
        },
      });
    }
    if (!request.headers.has('Content-Type')) {
      if (request.body instanceof FormData) {
        console.log('Não tem content e é form data', request.headers);
        // request = request.clone({
        //     setHeaders: {
        //         'content-type': 'multipart/form-data'
        //     }
        // });
      } else {
        request = request.clone({
          setHeaders: {
            'content-type': 'application/json', // 'content-type': 'application/json'
          },
        });
      }
    }
    request = request.clone({
      headers: request.headers.set('Accept', 'text/plain'),
    });

    return next.handle(request).pipe(
      map((event: HttpEvent<any>) => {
        if (event instanceof HttpResponse) {
          //  console.log('event--->>>', event);
        }
        return event;
      }),
      catchError((error: HttpErrorResponse) => {
        console.log(error);
        if (
          error.error &&
          error.error.Errors &&
          error.error.Errors.length > 0
        ) {
          console.log(error.error.Errors[0]);
        }
        const errorMessage =
        error.error?.Errors?.[0] ||
        error.error?.message ||
        'Aconteceu um erro inesperado, volte a tentar novamente.';
               console.error('Erro HTTP:', errorMessage);
        //    return throwError(() => new Error(errorMessage));

        if (error.status === 401) {
          /*  this.router.navigate(['/login']);
                    Swal.hideLoading();
                    Swal.close(); */
          //  this.toastr.warning('Resource not found');
          this.handleUnauthorized();
        }
        if (error.status === 400) {
          // console.log(error.error);
        }
        return throwError(error);
      })
    );
  }
  private handleUnauthorized(): void {
    this.authSrvc.clearUserToken();
    this.router.navigate(['/login']);
       Swal.hideLoading();
       Swal.close();
  }
  isTokenValid(token: string): boolean {
    try {
      const decoded: any = JSON.parse(atob(token.split('.')[1])); // Decodifique o payload do JWT
      const currentTime = Math.floor(Date.now() / 1000); // Tempo atual em segundos
      return decoded.exp > currentTime; // Verifique se o token expirou
    } catch (e) {
      return false; // Token inválido
    }
  }
}
