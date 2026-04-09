import { Injectable } from '@angular/core';
import {
  HttpEvent,
  HttpInterceptor,
  HttpHandler,
  HttpRequest,
  HttpErrorResponse,
} from '@angular/common/http';
import { Observable,throwError, timer } from 'rxjs';
import { catchError } from 'rxjs/operators';
import Swal, { SweetAlertIcon } from 'sweetalert2';
import { NotificationService } from '../services/notification/notification.service';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { AuthService } from '../services/auth/auth.service';
import { Router } from '@angular/router';
import { ToastrService } from 'ngx-toastr';

@Injectable()
export class ErrorInterceptor implements HttpInterceptor {
  /**
   *
   */
  /*   constructor(private toastr: ToastrService) {


  } */

  /* intercept(req: HttpRequest<any>, next: HttpHandler) {
    return next.handle(req).pipe(
      catchError((error: HttpErrorResponse) => {
        console.log('Erro retornado pelo backend:', error);

        if (error.status === 404) {
          this.toastr.warning('Resource not found');
        }
        else if (error.status === 400) {
            this.toastr.warning('Something wrong with the request, please correct it and send it again.');
          }
           else if (error.status === 500) {
          this.toastr.error('Server error');
        } else {
          this.toastr.error('An unexpected error occurred');
        }


        let errorMessage = 'Ocorreu um erro inesperado.';
        if (error.error) {
          if (Array.isArray(error.error.Errors) && error.error.Errors.length > 0) {
            errorMessage = error.error.Errors[0]; // Pega a primeira mensagem no array de erros
          } else if (error.error.message) {
            errorMessage = error.error.message; // Usa o campo Message, se existir
          }
        }

        // Logar o erro completo para fins de depuração
        console.error('Erro HTTP Interceptado:', {
          status: error.status,
          message: errorMessage,
          errorDetails: error.error,
        });
         console.error('Erro HTTP:', errorMessage);
        return throwError(() => new Error(errorMessage));
      })
    );
  } */

  constructor(
    private notificationService: NotificationService,
    public activeModal: NgbActiveModal,
    private authSrvc: AuthService,
    private toastr: ToastrService,
    private router: Router
  ) {}

  shouldRetry(error: HttpErrorResponse){
    if(error.status >= 500){
      return timer(20000);
    }
    throw error;
  }

/*
intercept(request: HttpRequest<unknown>, next: HttpHandler): Observable<HttpEvent<unknown>> {
    return next.handle(request).pipe(retry({count: 2, delay: this.shouldRetry}));
  }

*/

  intercept(req: HttpRequest<any>, next: HttpHandler) {
    return next.handle(req).pipe(
      catchError((error: HttpErrorResponse) => {
        console.log('Erro retornado pelo backend:', error);

        // Não mostrar alerta de erro para requests de login, autenticação ou verificação de caixa
        const isLoginRequest = req.url.includes('/login') || req.url.includes('/auth') || req.url.includes('/caixa');

        switch (error.status) {
          case 404:
            if (!isLoginRequest) {
              this.toastr.error(`${error.url}`, 'Endpoint não encontrado.');
            }
            break;
          case 401:
            if (!isLoginRequest) {
              this.authSrvc.clearUserToken();
              this.router.navigate(['/login']);
              Swal.hideLoading();
              Swal.close();
            }
            break;
          case 400:
            if (!isLoginRequest) {
              this.toastr.error('Ocorreu um erro com a sua requisição', 'Erro');
            }
            break;
          case 403:
            if (!isLoginRequest) {
              this.notificationService.showError("Usuário não autorizado");
            }
            break;
          case 405:
            if (!isLoginRequest) {
              this.notificationService.showError("Método não autorizado");
            }
            break;
          case 503:
            if (!isLoginRequest) {
              this.notificationService.showError("Erro inesperado no servidor");
            }
            break;
          case 500:
            if (!isLoginRequest) {
              this.notificationService.showError('Erro no servidor');
            }
            break;
          default:
            // Não mostrar alerta genérico para login
            if (!isLoginRequest) {
              this.notificationService.showError("Aconteceu um erro inesperado");
            }
        }

        const errorMessage =
          error.error?.Errors?.[0] ||
          error.error?.message ||
          'Aconteceu um erro inesperado, volte a tente novamente.';

        // Não mostrar SweetAlert para requests de login/autenticação
        if (!isLoginRequest) {
          this.showMessage(
            'Erro',
            errorMessage,
            'error'
          ).then(() => this.activeModal.close('Save click'));
        }

        console.error('Erro HTTP:', errorMessage);

        return throwError(() => new Error(errorMessage));
      })
    );
  }

  private handleResponse(
    title: string,
    message: string,
    type: SweetAlertIcon
  ): void {
    this.showMessage(title, message, type).then(() => {
      this.closeModal();
    });
  }
  private closeModal(): void {
    this.activeModal.close('Save click');
  }

  showMessage(
    title: string,
    text: string,
    type: SweetAlertIcon,
    dialogRef?: NgbActiveModal
  ) {
    return Swal.fire({
      title: title,
      html: text,
      icon: type,
      showConfirmButton: true,
      confirmButtonColor: '#007BFF',
      didOpen: () => {
        Swal.hideLoading();
      },
      didClose: () => dialogRef?.close(),
    });
  }
}
