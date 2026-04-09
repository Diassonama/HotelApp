import { Component, Injector, OnInit } from '@angular/core';
import { FormBuilder, Validators } from '@angular/forms';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { BasePage } from '@shared/base-page';
import { ReportServerService, UtilsService } from '@service/index';
import { Publico } from '@shared/publico';
import { AnoLectivoActual } from '@core/models';
import { Observable } from 'rxjs';
import { DatePipe } from '@angular/common';

@Component({
  selector: 'app-consulta-reserva',
  templateUrl: './consulta-reserva.component.html',
  styleUrls: ['./consulta-reserva.component.scss']
})
export class ConsultaReservaComponent extends BasePage implements OnInit {

  constructor(injector: Injector , public activeModal: NgbActiveModal,private utilservice: UtilsService,private datepipe: DatePipe,
    private _formBuilder: FormBuilder,private reportService: ReportServerService,private publico: Publico,
    ) { super(injector); }


    pesquisaForm  =  this._formBuilder.group({
      DataInicio: [new Date()],
      DataFim: [new Date(), Validators.required]
    });

  ngOnInit(): void {
    this.publico.verificaLincenca();
    this.pesquisaForm  =  this._formBuilder.group({
      DataInicio: [new Date()],
      DataFim: [new Date(), Validators.required]
    });

  }

  onSubmit2() {
    this.pesquisaForm.get('DataInicio')?.setValue(new Date(this.pesquisaForm.get('DataInicio')?.value).toLocaleDateString());
    this.pesquisaForm.get('DataFim')?.setValue(new Date(this.pesquisaForm.get('DataFim')?.value).toLocaleDateString());
       this.reportService.alunoDivida(this.pesquisaForm.value).subscribe((response: Blob | MediaSource) => {
        this.pesquisaForm.get('DataInicio')?.setValue(new Date());
        this.pesquisaForm.get('DataFim')?.setValue(new Date());
        const fileURL = URL.createObjectURL(response);
          const link = document.createElement('a');
          link.href = fileURL;
          link.download = 'ListaReserva.pdf';
          link.click();
          window.URL.revokeObjectURL(link.href);

      }, (error: any) => {
        console.log('Error create employee', error);
        this.showMessage('Erro', 'Ocorreu um erro ao gerar o relatório, Tente novamente', 'error').then(() => this.activeModal.close('Save click'));
      });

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

      return !!(dataInicio && dataFim && !this.showDateRangeError());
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

    // Adicionar propriedade para loading
    isLoading = false;

    onSubmit(): void {
      if (this.pesquisaForm.valid && !this.showDateRangeError()) {
        this.isLoading = true;

        var datePipe = new DatePipe("en-US");
           let dt = datePipe.transform(this.pesquisaForm.get('DataFim')?.value,'yyyy/MM/dd');
           console.log(dt);


             let datefim = this.pesquisaForm.get('DataFim')?.value;
            this.pesquisaForm.get('DataInicio')?.setValue(this.datepipe.transform(this.pesquisaForm.get('DataInicio')?.value,'yyyy-MM-dd'));
          //  this.pesquisaForm.get('DataFim')?.setValue(new Date(this.pesquisaForm.get('DataFim')?.value));
           this.pesquisaForm.get('DataFim')?.setValue(this.datepipe.transform(this.pesquisaForm.get('DataFim')?.value,'yyyy-MM-dd'));


        // Simular processamento
        setTimeout(() => {
          this.isLoading = false;
      //    this.pesquisaForm.get('DataInicio')?.setValue(new Date(this.pesquisaForm.get('DataInicio')?.value).toLocaleDateString());
    //this.pesquisaForm.get('DataFim')?.setValue(new Date(this.pesquisaForm.get('DataFim')?.value).toLocaleDateString());
       this.reportService.listaReservas(this.pesquisaForm.value).subscribe((response: Blob | MediaSource) => {
        this.pesquisaForm.get('DataInicio')?.setValue(new Date());
        this.pesquisaForm.get('DataFim')?.setValue(new Date());
        const fileURL = URL.createObjectURL(response);
          /* const link = document.createElement('a');
          link.href = fileURL;
          link.download = 'ListaReserva.pdf';
          link.click(); */
          window.open(fileURL, '_blank');
          //window.URL.revokeObjectURL(link.href);

      }, (error: any) => {
        console.log('Error create employee', error);
        this.showMessage('Erro', 'Ocorreu um erro ao gerar o relatório, Tente novamente', 'error').then(() => this.activeModal.close('Save click'));
      });
        }, 2000);
      }
    }
}

