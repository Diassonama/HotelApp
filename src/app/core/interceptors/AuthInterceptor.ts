import { Injectable } from '@angular/core';
import {
  HttpRequest,
  HttpHandler,
  HttpEvent,
  HttpInterceptor,
  HttpErrorResponse,
} from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { Router } from '@angular/router';
import { AuthService } from '../services/auth/auth.service';
import { ToastrService } from 'ngx-toastr';
import { catchError } from 'rxjs/operators';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import Swal, { SweetAlertIcon } from 'sweetalert2';

@Injectable()
export class AuthInterceptor implements HttpInterceptor {
  constructor(
    private router: Router,
    private authService: AuthService, public activeModal: NgbActiveModal,
    private toastr: ToastrService
  ) {}

  intercept(request: HttpRequest<any>, next: HttpHandler): Observable<HttpEvent<any>> {
    const token = this.authService.loadUserToken();

    // Adiciona o token ao cabeçalho
    if (token) {
      request = request.clone({
        setHeaders: {
          Authorization: `Bearer ${token}`,
        },
      });
    }

    return next.handle(request).pipe(
      catchError((error: HttpErrorResponse) => {
        if (error.status === 401) {
          this.handleResponse('Erro', 'Usuário não autorizado ou token expirado', 'error');
          this.authService.clearUserToken();
          this.router.navigate(['/login']);
        } else if (error.status === 400) {
          this.handleResponse('Erro', 'Algo está errado com sua solicitação', 'error');
        } else if (error.status === 404) {
          this.handleResponse('Erro', 'Recurso não encontrado.', 'error');
        } else if (error.status === 500) {
          this.handleResponse('Erro', 'Erro no servidor', 'error');
        }
       /*  else {
          this.handleResponse('Erro', 'Ocorreu um erro inesperado.', 'error');
        } */

        return throwError(() => new Error(error.message));
      })
    );
  }

 private handleResponse(title: string, message: string, type: SweetAlertIcon): void {
    this.showMessage(title, message, type).then(() => {
      this.closeModal();
    });
  }
  private closeModal(): void {
    this.activeModal.close('Save click');
  }

  showMessage(title: string, text: string, type: SweetAlertIcon, dialogRef?: NgbActiveModal) {
    return Swal.fire({
        title: title,
        html: text,
        icon: type,
        showConfirmButton: true,
        confirmButtonColor: '#007BFF',
        didOpen: () => {
            Swal.hideLoading();
        },
        didClose: () => dialogRef?.close()

    });
}
}
