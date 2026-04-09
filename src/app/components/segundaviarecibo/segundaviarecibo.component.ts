import { Component, Injector, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { BasePage } from 'app/shared/base-page';
import { ReportServerService } from 'app/core/services';
import { Publico } from 'app/shared/publico';
import Swal, { SweetAlertIcon } from 'sweetalert2';
import { takeUntil } from 'rxjs/operators';
import { Subject } from 'rxjs';
import { SwalService } from 'app/shared/services';
import { ReciboService } from '@core/services/recibo.service';


@Component({
  selector: 'app-segundaviarecibo',
  templateUrl: './segundaviarecibo.component.html',
  styleUrls: ['./segundaviarecibo.component.scss']
})
export class SegundaviareciboComponent extends BasePage implements OnInit {
  pesquisaForm: FormGroup;
  isLoading = false;
  private destroySubject: Subject<void> = new Subject();
  constructor(
    injector: Injector,
    public activeModal: NgbActiveModal,
    private _formBuilder: FormBuilder,
    private reportService: ReportServerService,
    private publico: Publico,
    private reciboService: ReciboService,
  ) {
    super(injector);

    // Inicializar o formulário no construtor
    this.pesquisaForm = this._formBuilder.group({
      NumeroCheckin: ['', [Validators.required, Validators.pattern(/^\d+$/)]]
    });
  }

  ngOnInit(): void {
    this.publico.verificaLincenca();
    this.initializeForm();
  }

  private initializeForm(): void {
    this.pesquisaForm = this._formBuilder.group({
      NumeroCheckin: ['', [Validators.required, Validators.pattern(/^\d+$/)]]
    });
  }

  onSubmit(): void {
    if (this.pesquisaForm.valid) {
      this.isLoading = true;

      // Preparar dados para envio
      const formData = this.prepareFormData();

      // Chamar serviço para gerar segunda via do recibo
/*       this.reportService.getInvoiceHotel(formData.NumeroCheckin).subscribe({
        next: (response: Blob | MediaSource) => {
          this.handleSuccessResponse(response);
        },
        error: (error: any) => {
          this.handleErrorResponse(error);
        },
        complete: () => {
          this.isLoading = false;
        }

      }); */


      this.reciboService.obterReciboPdf(formData.NumeroCheckin).subscribe({
      next: (blob) => this.abrirBlob(blob),
      error: (error) => console.error('Erro ao abrir nota de hospedagem', error)
      ,
        complete: () => {
          this.isLoading = false;
        }});
    } else {
      this.markFormGroupTouched();
      this.showValidationMessage();
    }
  }

  private prepareFormData(): any {
    const numeroCheckin = this.pesquisaForm.get('NumeroCheckin')?.value;

    return {
      NumeroCheckin: parseInt(numeroCheckin, 10)
    };
  }

  private handleSuccessResponse(response: Blob | MediaSource): void {
    // Resetar formulário
    this.resetForm();

    // Abrir relatório
    const fileURL = URL.createObjectURL(response);
    window.open(fileURL, '_blank');

    // Fechar modal após sucesso
    setTimeout(() => {
      this.activeModal.close('Success');
    }, 500);
  }

  private handleErrorResponse(error: any): void {
    console.error('Erro ao gerar segunda via do recibo:', error);

    let errorMessage = 'Ocorreu um erro ao gerar a segunda via do recibo. Tente novamente.';

    // Verificar se é erro específico de check-in não encontrado
    if (error.status === 404 || error.error?.message?.includes('não encontrado')) {
      errorMessage = 'Check-in não encontrado. Verifique o número informado e tente novamente.';
    }

    Swal.fire({
      title: 'Erro',
      text: errorMessage,
      icon: 'error',
      confirmButtonText: 'OK'
    }).then(() => {
      this.activeModal.close('Error');
    });
  }

  private resetForm(): void {
    this.pesquisaForm.patchValue({
      NumeroCheckin: ''
    });
  }

  private markFormGroupTouched(): void {
    Object.keys(this.pesquisaForm.controls).forEach(key => {
      const control = this.pesquisaForm.get(key);
      control?.markAsTouched();
    });
  }

  private showValidationMessage(): void {
    Swal.fire({
      title: 'Atenção',
      text: 'Por favor, informe um número de check-in válido',
      icon: 'warning',
      confirmButtonText: 'OK'
    });
  }

  // Validações
  hasFieldError(fieldName: string): boolean {
    const field = this.pesquisaForm.get(fieldName);
    return !!(field && field.invalid && (field.dirty || field.touched));
  }

  getFieldError(fieldName: string): string {
    const field = this.pesquisaForm.get(fieldName);
    if (!field?.errors) return '';

    if (field.errors['required']) {
      return 'Número do check-in é obrigatório';
    }

    if (field.errors['pattern']) {
      return 'Informe apenas números';
    }

    return 'Campo inválido';
  }

  // Métodos auxiliares para UX
  getCheckinPreview(): string {
    const numeroCheckin = this.pesquisaForm.get('NumeroCheckin')?.value;
    return numeroCheckin ? `Check-in #${numeroCheckin}` : '';
  }

  isFormValid(): boolean {
    return this.pesquisaForm.valid;
  }

  onCancel(): void {
    this.activeModal.dismiss('Cancel');
  }
async abrirTipoRecibo(tipo: any, Recibo: any) {
    if (tipo === 'print') {
      // Swal.fire('Documento impresso com sucesso!', '', 'success');
      this.printOrOpenPdf(Recibo, 'Print');
      //  this.route.navigateByUrl("/Home/" + this.novoDado.id);
    } else if (tipo === 'pdf') {
      //Swal.fire('Documento aberto com sucesso', '', 'info');
      this.printOrOpenPdf(Recibo, 'Open');
    } else if (tipo === 'email') {
      const email = await this.getEmailForRecibo();

      if (email) {
        await this.reciboService
          .enviarReciboNotaViaEmail(Recibo, {
            tipoDocumento: 'recibo',
            emailDestino: email,
            enviarParaEmpresa: false
          })
          .pipe(takeUntil(this.destroySubject))
          .toPromise();
        await SwalService.emailSent(email);
      }
    }
  }

   // Método auxiliar para solicitar o e-mail
    private async getEmailForRecibo(): Promise<string | null> {
      const modal = document.getElementById('exampleModalCenter');
      if (modal) {
        modal.classList.remove('show'); // Remove a classe 'show'
        modal.style.display = 'none'; // Oculta o modal
        document.body.classList.remove('modal-open'); // Remove a classe do body
        const backdrop = document.querySelector('.modal-backdrop');
        if (backdrop) {
          backdrop.remove(); // Remove o fundo da modal
        }
      }
      return await SwalService.getEmail('Enviar Recibo por E-mail');
    }

 printOrOpenPdf(id: string, tipo: string) {
    console.log(id);

    this.reportService.getInvoiceHotel(id).subscribe((data: any) => {
      const fileURL = URL.createObjectURL(data);
      // this.loadMatricula();

      if (tipo == 'Print') {
        const iframe = document.createElement('iframe');
        iframe.style.display = 'none';
        iframe.src = fileURL;
        document.body.appendChild(iframe);
        iframe.contentWindow?.print();
        //    this.onReport(data)
        //  this.route.navigateByUrl("/Rack");
      } else {
        // window.open(fileURL, "_blank"); //,  "_blank"
        //  const url = window.URL.createObjectURL(data);
        // window.open(url);

        const link = document.createElement('a');
        link.href = fileURL;
        link.download = `FT_${id}.pdf`;
        link.click();
        window.URL.revokeObjectURL(link.href);
      }
    });
  }

  // Formatação do número de check-in durante digitação
  onCheckinInput(event: any): void {
    let value = event.target.value;

    // Remover caracteres não numéricos
    value = value.replace(/\D/g, '');

    // Limitar a 10 dígitos
    if (value.length > 10) {
      value = value.substring(0, 10);
    }

    // Atualizar o formulário
    this.pesquisaForm.patchValue({
      NumeroCheckin: value
    });
  }
}
