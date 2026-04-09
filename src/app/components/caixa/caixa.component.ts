import { CurrencyPipe } from '@angular/common';
import { Component, Injector, OnInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { MovimentoCaixa, MovimentosCaixa } from '@core/models/index';
import { NgbActiveModal, NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { MovimentoCaixaService, MensalidadeService, PagamentosService, ReportServerService }  from '@service/index';
import {BasePage} from '@shared/base-page'
import { CONSTS } from '@shared/const';
import { Publico } from '@shared/publico';
import { Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';
import Swal, { SweetAlertIcon } from 'sweetalert2';
import { AberturaCaixaComponent } from '../abertura-caixa/abertura-caixa.component';


@Component({
  selector: 'app-caixa',
  templateUrl: './caixa.component.html',
  styleUrls: ['./caixa.component.scss']
})
export class CaixaComponent extends BasePage implements OnInit {
  [x: string]: any;

  // Propriedade para usar Math no template
  Math = Math;
    movimentoCaixaReport: MovimentoCaixa = {
     DataFim: new Date(),
      DataInicio: new Date(),
      Perfil: "",
      Usuario: ""

    };
    perfil?: string;
    usuario: any;

  private destroySubject: Subject<void> = new Subject();
  constructor(injector: Injector, private caixaService: MovimentoCaixaService, private publico: Publico, private mensalidadeService: MensalidadeService,
    private modalService: NgbModal, private pagamentoService: PagamentosService,
   // private currentRoute: ActivatedRoute,
   private reportService: ReportServerService,
    private cp: CurrencyPipe,
    public activeModal: NgbActiveModal,


    ) {
    super(injector);
  }
    movimentoCaixa : any ; //MovimentosCaixa[] = [];
    mov: any [] = [];
    alunoDocumento: any[] = [];
    AlunoContactos: any[] = [];
    public page = 1;
    public pageSize = 5;
    collectionSize = 0;
    closeResult = '';
  ngOnInit(){
    this.publico.verificaLincenca();
    this.loadMov();

     this.perfil = atob(localStorage.getItem(CONSTS.USER_PERMITION_LABEL)).toString().trim();
    this.usuario = localStorage.getItem(CONSTS.USER_NAME)
    //this.checkInService.startChecking();

    this.movimentoCaixaReport = {
      DataInicio: new Date(),
      DataFim: new Date(),
      Perfil : this.perfil,
      Usuario:this.usuario
    }

  }

  fechamentoCaixa(){
    console.log(this.movimentoCaixaReport);
    this.reportService.fechamentoCaixa(this.movimentoCaixaReport).subscribe((response: Blob | MediaSource) => {
//console.log(response);
      const fileURL = URL.createObjectURL(response);

         window.open(fileURL);

    }, (error: any) => {
      console.log('Error create employee', error);
      this.showMessage('Erro', 'Ocorreu um erro ao gerar o relatório, Tente novamente', 'error').then(() => this.activeModal.close('Save click'));
    });
  }

  loadMov() {
    this.showLoadingView();
      this.caixaService.loadAll({}).pipe(takeUntil(this.destroySubject)).subscribe((response: any) => {
          this.movimentoCaixa = response;
          this.mov = response.movimento;

          this.showContentView();
        }, error => {
          console.log('Error a efetuar requisicao', error);
        });
    }

    AnularPagamento(dados: any) {
      //  let Recibo = 'FR ' + this.aluno.Anolectivo + '/' + Factura;
        Swal.fire({
          title: 'Deseja anular a Factura nº. ' + dados.id, //this.mensalidadeService.getTotalPrice(),
          text: 'Total: ' + this.cp.transform(dados.valorPago,'Kz ','symbol','1.2-2'),
          icon: 'question',
          showCancelButton: true,
          confirmButtonColor: '#3085d6',
          cancelButtonColor: '#d33',
          confirmButtonText: "Anular",
          cancelButtonText: 'Cancelar',
        }).then((result: { isConfirmed: any; }) => {
          if (result.isConfirmed) {
            this.pagamentoService.anularPagamento(dados.pagamentosId).pipe(takeUntil(this.destroySubject)).subscribe(
              (response: any) => {
               // this.loadMov();
              /*   this.showMessage( 'success', 'Pagamento anulado com sucesso', 'success').then(() => {
                  this.activeModal.close('Save click')
                  this.loadMov();
                }); */

                const messageType = response.success ? 'success' : 'info';
                const title = response.success ? 'Sucesso' : 'Atenção!';
                this.handleResponse(title, response.message, messageType);

              },
              (error: any) => {
                console.log('Error create Matricula', error);
                this.showMessage( 'Erro', 'Ocorreu um erro ao anular o pagamento Tente novamente', 'error').then(() => this.activeModal.close('Save click'));
              }
            );
          }
        });
      }
      private handleResponse(
        title: string,
        message: string,
        type: SweetAlertIcon
      ): void {
        this.showMessage(title, message, type).then(() => {
          this.closeModal();
          this.loadMov();
        //  this.carregaDados();

        });
      }

      // Método para fechar o modal
      private closeModal(): void {
        this.activeModal.close('Save click');
      }

      // Método para abrir modal de abertura de caixa
      abrirCaixa(): void {
        const modalRef = this.modalService.open(AberturaCaixaComponent, {
          backdrop: 'static',
          size: 'md',
          keyboard: false,
          centered: true
        });

        modalRef.result.then(
          (result) => {
            console.log('Caixa aberto:', result);
            // Recarregar dados após abertura de caixa
            this.loadMov();
            Swal.fire({
              icon: 'success',
              title: 'Sucesso!',
              text: 'Caixa aberto com sucesso',
              confirmButtonText: 'OK'
            });
          },
          (reason) => {
            console.log('Modal fechado:', reason);
          }
        );
      }

      ngOnDestroy() {
        // Unsubscribe from all observables
        this.destroySubject.next();
        this.destroySubject.complete();
      }
}
