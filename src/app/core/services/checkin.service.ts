import { Injectable } from '@angular/core';
import { ApiService } from './api/api.service';
import { HttpErrorResponse } from '@angular/common/http';
import { catchError } from 'rxjs/operators';
import { throwError } from 'rxjs';
import Swal, { SweetAlertIcon } from "sweetalert2";
import { ToastrService } from 'ngx-toastr';
import { interval, Subscription } from 'rxjs';


@Injectable({
  providedIn: 'root'
})
export class CheckinService {

  constructor(private api: ApiService, private toastr: ToastrService) { }
  private subscription!: Subscription;

  startChecking(): void {
    // Verifica a cada 3 minutos
    const timer = interval(4 * 60 * 1000);

/*     setInterval(() => {
      this.checkDelayedCheckIns();
      console.log("Executando a cada minuto");
      // Coloque aqui o código que deseja executar repetidamente
  }, 1 * 60 * 1000); // 1 minuto
 */
     this.subscription = timer.subscribe(() => {
      this.checkDelayedCheckIns();
    });
  }

  stopChecking(): void {
    if (this.subscription) {
      this.subscription.unsubscribe();
    }
  }
  private checkDelayedCheckIns(): void {
    this.api.get('/Apartamento/QuartoAtrasados')
      .subscribe((rooms: any) => {
        if (rooms.data.length > 0) {
           rooms.data.forEach((room: any) => {
            this.toastr.warning(
              `O ${room.codigo} está com check-in atrasado!`,
              'Check-in Atrasado'
            );
          });
        }
      }, error => {
        console.error('Erro ao verificar check-ins atrasados:', error);
      });
  }

  loadAll(params: any){
    return this.api.get('/Checkin', params);
    // return this.api.get('/employeeCards.json', params);
  }

  create(formContent: any){
    return this.api.post('/Checkin', formContent);
  }



  checkout(formContent: any){
    return this.api.post('/Checkin/checkout', formContent)
    ;
  }

    checkoutManual(formContent: any){
    return this.api.post('/Checkin/checkout-manual', formContent)
    ;
  }
/* checkout(data: any) {
    return this.http.post('/api/checkout', data).pipe(
      catchError((error: HttpErrorResponse) => {
        // Extrair a mensagem de erro
        const errorMessage = this.extractErrorMessage(error);
        console.error(errorMessage);
        return throwError(() => new Error(errorMessage));
      })
    );
  }
*/
  private extractErrorMessage(error: HttpErrorResponse): string {
    if (error.error && error.error.Errors && error.error.Errors.length > 0) {
      return error.error.Errors[0]; // Captura a primeira mensagem de erro
    }
    return error.message || 'Ocorreu um erro inesperado.';
  }


  update(formContent: any){
    return this.api.actualizar('/Checkin', formContent);
  }

  loadById(id: any) {
    console.log('Carregando check-in com ID:', id);
    return this.api.get(`/Checkin/${id}`);
  }
  delete(id: any) {
    return this.api.apagar('/Checkin' , id);
  }

  // 🇦🇴 Método para transferir hóspede entre quartos
  transferirHospede(dadosTransferencia: any) {
    return this.api.actualizar('/Hospedagens/transferencia', dadosTransferencia).pipe(
      catchError((error: HttpErrorResponse) => {
        const errorMessage = this.extractErrorMessage(error);
        console.error('Erro na transferência:', errorMessage);
        return throwError(() => new Error(errorMessage));
      })
    );
  }
}

