import { CONSTS, NiveisDeAcesso } from './const'
import { Injector } from "@angular/core";
import { NgbModal, NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import * as moment from "moment";
import Swal, { SweetAlertIcon } from "sweetalert2";
import { Router } from '@angular/router';
import { UtilsService } from '../core/services/utils/utils.service';
import { SerialService } from '../core/services';
import { SerialSistema } from '../core/models';
import { delay, take, tap } from 'rxjs/operators';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../environments/environment';
import { SwalService } from './services/swal.service';
export abstract class BasePage {

    durationInSeconds = 3;
    public countyList: any;
    private _dialogCtrl: NgbModal;
    invalidsCandidates: string = '';
    localUserRoles: Array<any> | undefined;
    permitions = NiveisDeAcesso;

    public isContentViewVisible = false;
    public isEmptyViewVisible = false;
    public isErroViewVisible = false;
    public _routerCtrl: Router;


    constructor(injector: Injector, ) {
        this._dialogCtrl = injector.get(NgbModal);
        this._routerCtrl = injector.get(Router);
        this.loadCurrentRoles();
        //this.totalDays();
    }

    /**
     * Carrega os papéis/roles do usuário atual
     */
    protected loadCurrentRoles(): void {
        try {
            // Tenta carregar roles do localStorage ou sessionStorage
            const storedRoles = localStorage.getItem('userRoles') || sessionStorage.getItem('userRoles');
            if (storedRoles) {
                this.localUserRoles = JSON.parse(storedRoles);
            } else {
                // Define roles padrão se não houver no storage
                this.localUserRoles = ['tecnico']; // Role padrão
            }
        } catch (error) {
            console.warn('Erro ao carregar roles do usuário:', error);
            this.localUserRoles = ['tecnico']; // Fallback seguro
        }
    }

    getAgeFromDob(dob: any) {
        return moment().diff(dob, 'years');
    }

    onShowModalDialog(component: any, data?: any, minWidth: any = '800px', customCss?: any) {
        const modalResult = this._dialogCtrl.open(component,
            {}
        );
        return modalResult;
    }

    protected abrirBlob(blob: Blob): void {
  const url = window.URL.createObjectURL(blob);
  window.open(url);
  // Limpar a URL após abrir
  setTimeout(() => window.URL.revokeObjectURL(url), 100);
}

protected baixarBlob(blob: Blob, fileName: string): void {
  const url = window.URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = fileName;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  window.URL.revokeObjectURL(url);
}

    showContentView() {
        this.dismissLoadingView();
        this.isContentViewVisible = true;
        this.isEmptyViewVisible = false;
        this.isErroViewVisible = false;
    }

    showEmptyView() {
        this.dismissLoadingView();
        this.isContentViewVisible = false;
        this.isEmptyViewVisible = true;
        this.isErroViewVisible = false;
    }

    showErrorView(title: string, content: string = '') {
        this.dismissLoadingView();
        this.showMessage(title, content, 'error');
        this.isContentViewVisible = false;
        this.isEmptyViewVisible = false;
        this.isErroViewVisible = true;
    }

    showMessage(title: string, text: string, type: SweetAlertIcon, dialogRef?: NgbActiveModal) {
        // Usar SwalService para melhor experiência
        switch(type) {
            case 'success':
                return SwalService.success(title, text);
            case 'error':
                return SwalService.error(title, text);
            case 'warning':
                return SwalService.warning(title, text);
            case 'info':
                return SwalService.info(title, text);
            case 'question':
                return SwalService.confirm(title, text);
            default:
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

    showSwalWithConfirmationAndExecuteFunction(functionName: string, title: string, text: string, type: SweetAlertIcon) {
      Swal.fire({
        title: title,
        text: text,
        icon: type,
        showCancelButton: true,
        confirmButtonText: 'Sim',
        cancelButtonText: 'Não'
      }).then((result) => {
        if (result.isConfirmed) {
          const functionToExecute = this[functionName];
          if (typeof functionToExecute === 'function') {
            functionToExecute();
          } else {
            Swal.fire('A função não existe.');
          }
        }
      });
    }

    showMessageWithConfirm(title: string, text: string, type: SweetAlertIcon, dialogRef?: NgbActiveModal) {

    return      Swal.fire({
            title: title,
            html: text,
            icon: type,
            showConfirmButton: true,
            confirmButtonColor: '#007BFF',
            didOpen: () => {
           //     Swal.hideLoading();
                Swal.fire({
  title: 'Tem certeza?',
  text: "Não podera reverter esta acção!",
  icon: 'warning',
  showCancelButton: true,
  confirmButtonColor: '#3085d6',
  cancelButtonColor: '#d33',
  confirmButtonText: 'Sim, pode apagar!'
}).then((result) => {
  if (result.isConfirmed) {
    Swal.fire(
      'Apagado!',
      'Registo apagado com sucesso.',
      'success'
    )
  }
});
            },
            didClose: () => dialogRef?.close()

        });



/*
return Swal.fire({
  title: title,
  text: text,
  icon: 'question',
  showCancelButton: true,
  confirmButtonText: 'Emitir',
  cancelButtonText: 'Cancelar',
  reverseButtons: true
}).then((result) => {
  if (result.isConfirmed) {
    Swal.fire(

        {

        confirmButtonColor: '#3085d6',
  cancelButtonColor: '#d33',
  confirmButtonText: 'Yes, delete it!'


  }
    )
  } else if (
    // Read more about handling dismissals below
    result.dismiss === Swal.DismissReason.cancel
  ) {
    Swal.fire(
      'Cancelled',
      'Your imaginary file is safe :)',
      'error'
    )
  }
})
*/



    }

/* const swalWithBootstrapButtons = Swal.mixin({
  customClass: {
    confirmButton: 'btn btn-success',
    cancelButton: 'btn btn-danger'
  },
  buttonsStyling: false
})

swalWithBootstrapButtons.fire({
  title: 'Are you sure?',
  text: "You won't be able to revert this!",
  icon: 'warning',
  showCancelButton: true,
  confirmButtonText: 'Yes, delete it!',
  cancelButtonText: 'No, cancel!',
  reverseButtons: true
}).then((result) => {
  if (result.isConfirmed) {
    swalWithBootstrapButtons.fire(
      'Deleted!',
      'Your file has been deleted.',
      'success'
    )
  } else if (
    // Read more about handling dismissals below
    result.dismiss === Swal.DismissReason.cancel
  ) {
    swalWithBootstrapButtons.fire(
      'Cancelled',
      'Your imaginary file is safe :)',
      'error'
    )
  }
}) */

/* Swal.fire({
  title: 'Are you sure?',
  text: "You won't be able to revert this!",
  icon: 'warning',
  showCancelButton: true,
  confirmButtonColor: '#3085d6',
  cancelButtonColor: '#d33',
  confirmButtonText: 'Yes, delete it!'
}).then((result) => {
  if (result.isConfirmed) {
    Swal.fire(
      'Deleted!',
      'Your file has been deleted.',
      'success'
    )
  }
}) */


    /**
     * Atualiza contexto do AI Assistant baseado na página atual
     */
    updateAIContext(module: string, additionalData?: any): void {
        // Importar dinamicamente para evitar dependência circular
        import('./services/gemini-chat.service').then(({ GeminiChatService }) => {
            const geminiService = new GeminiChatService();
            geminiService.updateSystemContext({
                currentModule: module,
                userRole: this.getCurrentUserRole(),
                systemData: additionalData
            });
        }).catch(err => {
            console.warn('AI Assistant não disponível:', err);
        });
    }

    /**
     * Obtém o papel do usuário atual
     */
    private getCurrentUserRole(): string {
        if (this.localUserRoles && this.localUserRoles.length > 0) {
            // Retorna o primeiro role ou o mais relevante
            return this.localUserRoles[0];
        }
        return 'tecnico'; // Role padrão
    }

    /**
     * Abre o AI Assistant com uma pergunta específica
     */
    openAIAssistant(question?: string): void {
        // Disparar evento personalizado para abrir o chat
        const event = new CustomEvent('openAIChat', {
            detail: { question }
        });
        window.dispatchEvent(event);
    }

    /**
     * Métodos melhorados para usar SwalService
     */
    async showSuccessMessage(title: string, text?: string): Promise<any> {
        return await SwalService.success(title, text);
    }

    async showErrorMessage(title: string, text?: string): Promise<any> {
        return await SwalService.error(title, text);
    }

    async showWarningMessage(title: string, text?: string): Promise<any> {
        return await SwalService.warning(title, text);
    }

    async showConfirmMessage(title: string, text?: string, confirmText = 'Confirmar', cancelText = 'Cancelar'): Promise<any> {
        return await SwalService.confirm(title, text, confirmText, cancelText);
    }

    /**
     * Loading melhorado
     */
    showLoadingView() {
        SwalService.showLoading('Processando...', 'Por favor, aguarde enquanto processamos sua solicitação.');
    }

    showLoadingViewSemTitulo() {
        SwalService.showLoading();
    }

    dismissLoadingView() {
        SwalService.closeLoading();
    }

    onUpdateNotifications(utilService: UtilsService){
        utilService.loadNotification({}).subscribe((response: any) => {
            console.log('Success on load notification', response);
            utilService.setNotification(response);
            console.log('Call to validate card', utilService.getNotification());
          }, error => {
            console.log('Error on load notifications', error);

          });
    }
}

export class CrudGenerico<T> {

  constructor(protected http: HttpClient, private API_URL: any) {}
   fullUrl = `${environment.API_URL_BASE}${environment.API_URL_PATH}`;
   fullUrlRecibo = `${environment.API_RECIBO_URL_BASE}${environment.API_URL_PATH}`;
  list() {
    return this.http.get<T[]>(`${this.fullUrl}${this.API_URL}`)
      .pipe(
        delay(2000),
        tap(console.log)
      );
  }

  loadByID(id: any) {
    return this.http.get<T>(`${this.fullUrl}${this.API_URL}/${id}`).pipe(take(1));
  }

  private create(record: T) {
    return this.http.post(`${this.fullUrl}${this.API_URL}`, record).pipe(take(1));
  }

/*   private update(record: T) {
    return this.http.put(`${this.fullUrl}${this.API_URL}/${record['id']}`, record).pipe(take(1));
  }

  save(record: T) {
    if (record.id) {
      return this.update(record);
    }
    return this.create(record);
  } */

  remove(id: any) {
    return this.http.delete(`${this.fullUrl}${this.API_URL}/${id}`).pipe(take(1));
  }
}
