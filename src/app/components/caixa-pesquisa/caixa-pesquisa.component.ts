import { Component, Injector, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { BasePage } from '@shared/base-page';
import { ReportServerService } from '@service/index';
import { Publico } from '@shared/publico';
import { DatePipe } from '@angular/common';
import { ReciboService } from '@core/services/recibo.service';


@Component({
  selector: 'app-caixa-pesquisa',
  templateUrl: './caixa-pesquisa.component.html',
  styleUrls: ['./caixa-pesquisa.component.scss']
})
export class CaixaPesquisaComponent extends BasePage implements OnInit {
  pesquisaForm: FormGroup;
  isLoading = false;

  constructor(
    injector: Injector,
    public activeModal: NgbActiveModal,
    private datepipe: DatePipe,
    private _formBuilder: FormBuilder,
    private reportService: ReportServerService,
    private publico: Publico,
    private reciboService: ReciboService
  ) {
    super(injector);

    // Inicializar o formulário no construtor
    this.pesquisaForm = this._formBuilder.group({
      DataInicio: [new Date(), Validators.required],
      DataFim: [new Date(), Validators.required],
    });
  }

  ngOnInit(): void {
    this.publico.verificaLincenca();
    this.initializeForm();
  }

  private initializeForm(): void {
    this.pesquisaForm = this._formBuilder.group({
      DataInicio: [new Date(), Validators.required],
      DataFim: [new Date(), Validators.required],
    });
  }

  onSubmit(): void {
    if (this.pesquisaForm.valid && this.isDateRangeValid()) {
      this.isLoading = true;

      // Preparar dados para envio
      const formData = this.prepareFormData();

/*       this.reportService.lancamentoCaixa(formData).subscribe({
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



          this.reciboService.obterMovimentoCaixaPdf(formData).subscribe({
            next: (blob) => this.abrirBlob(blob),
            error: (error) => console.error('Erro ao abrir movimento-caixa', error)
            ,
        complete: () => {
          this.isLoading = false;
        }
          });

    } else {
      this.markFormGroupTouched();
      this.showValidationMessage();
    }
  }

  private prepareFormData(): any {
    const dataInicio = this.pesquisaForm.get('DataInicio')?.value;
    const dataFim = this.pesquisaForm.get('DataFim')?.value;

    return {
      DataInicio: this.datepipe.transform(dataInicio, 'yyyy-MM-dd'),
      DataFim: this.datepipe.transform(dataFim, 'yyyy-MM-dd')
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
    console.error('Erro ao gerar relatório de caixa:', error);
    this.showMessage(
      'Erro',
      'Ocorreu um erro ao gerar o relatório de caixa. Tente novamente.',
      'error'
    ).then(() => {
      this.activeModal.close('Error');
    });
  }

  private resetForm(): void {
    this.pesquisaForm.patchValue({
      DataInicio: new Date(),
      DataFim: new Date()
    });
  }

  private markFormGroupTouched(): void {
    Object.keys(this.pesquisaForm.controls).forEach(key => {
      const control = this.pesquisaForm.get(key);
      control?.markAsTouched();
    });
  }

  private showValidationMessage(): void {
    if (!this.isDateRangeValid()) {
      this.showMessage('Atenção', 'A data de início deve ser anterior ou igual à data final', 'warning');
    } else {
      this.showMessage('Atenção', 'Por favor, preencha todos os campos obrigatórios', 'warning');
    }
  }

  // Validações
  isDateRangeValid(): boolean {
    const dataInicio = this.pesquisaForm.get('DataInicio')?.value;
    const dataFim = this.pesquisaForm.get('DataFim')?.value;

    if (!dataInicio || !dataFim) return true;

    return new Date(dataInicio) <= new Date(dataFim);
  }

  showDateRangeError(): boolean {
    const dataInicio = this.pesquisaForm.get('DataInicio')?.value;
    const dataFim = this.pesquisaForm.get('DataFim')?.value;

    if (!dataInicio || !dataFim) return false;

    return new Date(dataInicio) > new Date(dataFim);
  }

  showSummary(): boolean {
    const dataInicio = this.pesquisaForm.get('DataInicio')?.value;
    const dataFim = this.pesquisaForm.get('DataFim')?.value;

    return !!(dataInicio && dataFim && this.isDateRangeValid());
  }

  getFormattedDateRange(): string {
    const dataInicio = this.pesquisaForm.get('DataInicio')?.value;
    const dataFim = this.pesquisaForm.get('DataFim')?.value;

    if (!dataInicio || !dataFim) return '';

    const formatDate = (date: Date) => {
      return new Date(date).toLocaleDateString('pt-BR');
    };

    return `${formatDate(dataInicio)} até ${formatDate(dataFim)}`;
  }

  getTotalDays(): number {
    const dataInicio = this.pesquisaForm.get('DataInicio')?.value;
    const dataFim = this.pesquisaForm.get('DataFim')?.value;

    if (!dataInicio || !dataFim) return 0;

    const inicio = new Date(dataInicio);
    const fim = new Date(dataFim);
    const diffTime = Math.abs(fim.getTime() - inicio.getTime());
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24)) + 1;

    return diffDays;
  }

  hasFieldError(fieldName: string): boolean {
    const field = this.pesquisaForm.get(fieldName);
    return !!(field && field.invalid && (field.dirty || field.touched));
  }

  getFieldError(fieldName: string): string {
    const field = this.pesquisaForm.get(fieldName);
    if (!field?.errors) return '';

    if (field.errors['required']) {
      return fieldName === 'DataInicio' ? 'Data de início é obrigatória' : 'Data final é obrigatória';
    }

    return 'Campo inválido';
  }

  onCancel(): void {
    this.activeModal.dismiss('Cancel');
  }
}
