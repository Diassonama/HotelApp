//#region  "IMPORTS"
import { Component, OnInit, ViewChild, Injector, Input } from '@angular/core';
import { Matricula, Mensalidade } from '../../../core/models/index';
import {
  NgbModal,
  ModalDismissReasons,
  NgbActiveModal,
  NgbDateStruct,
  NgbModalOptions,
} from '@ng-bootstrap/ng-bootstrap';
import { ActivatedRoute } from '@angular/router';
import {
  AbstractControl,
  FormBuilder,
  FormControl,
  FormGroup,
  ValidatorFn,
  Validators,
} from '@angular/forms';
import {
  TipoPagamento,
  Banco,
  pagamentoRequest,
  pagamentosRequested,
} from '../../../core/models/index';
import { Observable, Subject, of } from 'rxjs';
import { tap, catchError, map, takeUntil } from 'rxjs/operators';
import {
  UtilsService,
  MensalidadeService,
  TipoPagamentosService,
  CheckinService,
  MatriculaService,
  TurmaService,
  ClienteService,
  ReportServerService,
  AuthService,
  AlunoService,
  DataService,
  TipoHospedagemService,
  MotivoViagemService,
  CaixaService,
  EmpresaService,
  HospedagemService,
  PagamentosService,
  ParamService, NotificationService, FacturaEmpresaService
} from '../../../core/services/index';
import { HttpClient, HttpErrorResponse, HttpParams } from '@angular/common/http';
import { environment } from '../../../../environments/environment';
import { BasePage } from '../../../shared/base-page';
import Swal, { SweetAlertIcon } from 'sweetalert2';
import { DomSanitizer } from '@angular/platform-browser';
import { ReportComponent } from '../../report/report.component';
import { CurrencyPipe } from '@angular/common';
import { Publico } from '../../../shared/publico';
import { FormValidations } from '../../../shared/form-validations';
import { CustomvalidationService } from '../../../shared/customvalidation.service';
import {
  state,
  style,
  transition,
  trigger,
  animate,
} from '@angular/animations';

import { AberturaCaixaComponent } from '../../caixa/abertura-caixa/abertura-caixa.component';
import { MatDialog } from '@angular/material/dialog';
import { ToastrService } from 'ngx-toastr';
//#endregion
@Component({
  selector: 'app-factura-empresa-pagamentos',
  templateUrl: './factura-empresa-pagamentos.component.html',
  styleUrls: ['./factura-empresa-pagamentos.component.scss'],
  animations: [
    trigger('collapse', [
      state('expanded', style({ height: '*', opacity: 1 })),
      state('collapsed', style({ height: '0px', opacity: 0 })),
      transition('expanded <=> collapsed', [animate('300ms ease-in-out')]),
    ]),
  ],

})

export class FacturaEmpresaPagamentosComponent extends BasePage implements OnInit {
  [x: string]: any;
  _saldo: any;
  novoDado: any;
  currentDate: Date = new Date();
  showModal: boolean = false;

  apartamentoStatus:any;
  _valorMaxSaldo: number = 0;
  private destroySubject: Subject<void> = new Subject();
  constructor(
    injector: Injector,
    private _formBuilder: FormBuilder,
    private paramService: ParamService,
    private toastr: ToastrService,

    private apartamentoService: TurmaService,
    private tiposPagamentosService: TipoPagamentosService,
    private checkinService: CheckinService,
    private mensalidadeService: MensalidadeService,
    private motivoViagemService: MotivoViagemService,
    private modalService: NgbModal,
    private pagamentosService: PagamentosService,
    private currentRoute: ActivatedRoute,
    private tipoHospedagemService: TipoHospedagemService,
    private hospedagemService: HospedagemService,
    private empresaService: EmpresaService,
    private cp: CurrencyPipe,
    private alunoservice: AlunoService,
    private facturaEmpresaService: FacturaEmpresaService,
    private caixaService: CaixaService,
    public activeModal: NgbActiveModal,
    private dialog: MatDialog,
    private reportserver: ReportServerService,
    protected sanitizer: DomSanitizer,
    private publico: Publico  ) {
    super(injector);

    //  this.dadosdoaluno();
    this._valorMaxSaldo = 0;
   // this.caixa();
   this.modalOptions = {
    backdrop:'static',
    backdropClass:'customBackdrop'
  }
  }

  isCollapsed = true;
  @Input() public dadosRecebidos: any;

  toggleCollapse() {
    this.isCollapsed = !this.isCollapsed;
  }
  //@ViewChild('leftSidebar') leftSidebar: SidebarComponent;
  //  @ViewChild('rightSidebar') rightSidebar: SidebarComponent;
  @ViewChild('content', {static: false}) AberturaCaixComponet;
  today = new Date();
  isPago;
  CheckinForm = this._formBuilder.group({
    apartamentosId: ['', Validators.required],
    clientesId: ['', Validators.required],
    tipoHospedagensId: ['', Validators.required],
    empresasId: ['', Validators.required],
    motivoViagensId: ['', Validators.required],
    valorDiaria: ['', Validators.required],
    dataAbertura: [null, Validators.required],
    previsaoFechamento: [null, Validators.required],
    quantidadeCrianca: ['0', Validators.required],
    quantidadeHomens: ['1', Validators.required],
    quantidadeMulheres: ['0', Validators.required],
    hospede: [''],
  });
  pagamentos: any[] = [];
  totalPagamentos: number = 0;

  PagamentoForm = this._formBuilder.group({
    CheckinsId: ['', Validators.required],
    HospedesId: ['', Validators.required],
    Valor: ['', Validators.required],
    ValorPago: ['', Validators.required],
    DataPagamento: [new Date(), Validators.required],
    TipoPagamentosId: ['', Validators.required],
    Observacao: [''],
  });


  pagamentosRequest: pagamentosRequested = {
    pagamentoRequest: {
      checkinsId: 0,
      hospedesId: 0,
      valor: 0,
      valorPago: 0,
      dataPagamento: new Date(),
      tipoPagamentosId: 0,
      observacao: '',
    },
  };
  public cartItemList: any = [];
  localmensalidade: Mensalidade[] = [];
  public page = 1;
  public pageSize = 15;
  collectionSize = 0;
  closeResult = '';
  filter = new FormControl('');
  mensalidade2: Mensalidade[] = [];
  searchText: string = '';
  motivoViagens: any;
  tipoHospedagens: any;
  hospedes: any;
  empresas: any;
  hospedagem:any;
  mes: any;
  tiposPagamentos: any;
  public products: any = [];
  public grandTotal!: number;
  public totalItem: number = 0;
  currentUser: any;
  profileData: any;
  profileImage = 'assets/img/user.jpg';
  aluno?: any;
  tipoRecibo: any;
  acesso: any;
  Idmatricula: any;
  FacturaEmpresaId: any;
  dados: any;
  mensalidade: Mensalidade[] = [];
  activityHistory: any = [];
  TipoPagamento: Observable<TipoPagamento[]>;
  Bancos: Observable<Banco[]>;
  data: any;
  date;
  pdfSource: any;
  desconto = 0;
  fatura: any;
  checkAnoAnteriordivida: any;
  checkMesAnteriordivida: any; //boolean = false;

/*   saldo: any = {
    IdAluno: null,
    Valor: 0,
    TipoMovimento: null,
    Documento: null,
  }; */
  CaixaId: any;

/*   multa: any = {
    IdMatricula: null,
    IdMes: 0,
    ValorApagar: 0,
  }; */

  checkout: any = {
    checkinsId: 0,
    checkOutDate: new Date(),
    hospedesId: 0,
  };

  hospedagemUpdate: any = {
    dataAbertura: new Date(),
    previsaoFechamento: new Date(),
    quantidadeCrianca: 0,
    quantidadeHomens: 0,
    quantidadeMulheres: 0,
    tipoHospedagensId: 0,
    empresasId: 0,
    motivoViagensId: 0,
    valorDiaria: 0,
    apartamentosId: 0,
    idCliente: 0,
    id: 0,
  };
  valorRecebido: any;

  modalOptions:NgbModalOptions;

  ngOnInit(): void {
    this.loadAuxTables();
    this.publico.verificaLincenca();
    this.param();
     this.caixa();
    this.FacturaEmpresaId = this.currentRoute.snapshot.paramMap.get('id');
    this.carregaDados();
    this.CheckinForm.disable();

    this.CheckinForm.valueChanges.subscribe((formValues) => {
      const { dataAbertura, previsaoFechamento } = formValues;
      this.CheckinForm.get('previsaoFechamento')?.setValue(previsaoFechamento);
      this.CheckinForm.get('dataAbertura')?.setValue(dataAbertura);
      this.updatePrevisaoFechamento(previsaoFechamento);
      this.updatedataAbertura(dataAbertura);
    });
  }

  ngAfterViewInit() {
    this.caixaService.caixaAtual({})
    .subscribe({
      next: (data: any) => {
        console.log(data);
        this.CaixaId = data;

        if (data === 0) {
          this.abrirModalAberturaCaixa();
        }
      },
      error: (err) => {
        console.error('Erro ao buscar caixa atual:', err);
      }
    });

  }


private abrirModalAberturaCaixa() {
  this.modalService.open(AberturaCaixaComponent, {
    backdrop: 'static',
    size: 'md',
    keyboard: false,
    centered: true
  }).result.then(
    (result) => {
      this.closeResult = `Closed with: ${result}`;
      console.log('Modal close result', this.closeResult);
    },
    (reason) => {
      this.closeResult = `Dismissed ${this.getDismissReason(reason)}`;
      console.log('Modal close result', this.closeResult);
    }
  );
}

  verificarCaixa() {
    if (this.CaixaId === 0) {
      const dialogRef = this.dialog.open(AberturaCaixaComponent, {
        width: '400px',
        data: { caixaAtual: this.CaixaId },
      });

      dialogRef.afterClosed().subscribe((valor: number) => {
        if (valor > 0) {
          this.CaixaId = valor;
          console.log('Caixa atualizado para:', valor);
        }
      });
    } else {
      console.log('Caixa já aberto com valor:', this.CaixaId);
    }
  }

  abrirModal() {

    this.modalService
      .open(AberturaCaixaComponent, {
        ariaLabelledBy: 'modal-basic-title',
        size: 'lg',
      })
      .result.then(
        (result) => {
          this.closeResult = `Closed with: ${result}`;
         // this.loadData();
        },
        (reason) => {
          this.closeResult = `Dismissed ${this.getDismissReason(reason)}`;
        //  this.loadData();
        }
      );
  }

  updatePrevisaoFechamento(previsaoFechamento: any) {
    this.hospedagemUpdate.previsaoFechamento = previsaoFechamento;
  }
  updatedataAbertura(dataAbertura: any) {
    this.hospedagemUpdate.dataAbertura = dataAbertura;

  }

  onReport(pdfSource: any) {
    const modalref = this.modalService.open(ReportComponent, {
      ariaLabelledBy: 'modal-basic-title',
      size: 'lg',
    });
    modalref.componentInstance.pdfSource = pdfSource;
    modalref.componentInstance.isReadOnly = true;
    modalref.result.then(
      (result) => {
        this.closeResult = `Closed with: ${result}`;
        console.log('Modal close result', this.closeResult);
      },
      (reason) => {
        this.closeResult = `Dismissed ${this.getDismissReason(reason)}`;
        console.log('Modal close result', this.closeResult);
      }
    );
  }
  caixa() {

    this.caixaService.caixaAtual({}).subscribe((data: any) => {
      this.CaixaId = data;
    });
  }


  printOrOpenPdf(id: string, tipo: string) {
    this.param();
   console.log(id);

    this.reportserver.facturaEmpresa(id).subscribe((data: any) => {
      const fileURL = URL.createObjectURL(data);
       const blob = new Blob([data], { type: 'application/pdf' });
        const url = window.URL.createObjectURL(blob);
        window.open(url);
      //this.loadMatricula();
      this.MensalidadeForm.get('Borderoux')?.setValue('0');
      if (tipo == 'Print') {
        const iframe = document.createElement('iframe');
        iframe.style.display = 'none';
        iframe.src = fileURL;
        document.body.appendChild(iframe);
        iframe.contentWindow?.print();
        //    this.onReport(data)
      } else {
        // window.open(fileURL, "_blank"); //,  "_blank"
        //  const url = window.URL.createObjectURL(data);
        // window.open(url);

        


console.log(id);
        const link = document.createElement('a');
        link.href = fileURL;
        link.download = `FT_${id}.pdf`;
        link.click();
        window.URL.revokeObjectURL(link.href);
      }
    });
  }

  adjustToLocalTimezone(date: Date): Date {
    const offset = date.getTimezoneOffset(); // Diferença em minutos do UTC
    return new Date(date.getTime() - offset * 60000); // Subtrai o offset
  }


  // Função para adicionar dias a uma data
  addDays(date: Date, days: number): Date {
    const result = new Date(date);
    result.setDate(result.getDate() + days);
    return result;
  }

  getInvoiceId() {
    //  this.showLoadingView();
    this.mes = '';
    this.mensalidadeService
      .getInvoceId('FR', this.aluno.Anolectivo)
      .pipe(takeUntil(this.destroySubject))
      .subscribe(
        (response: any) => {
          this.fatura = response;
          this.MensalidadeForm.get('InvoiceId')?.setValue(response);
          console.log('Invoice carregado com sucesso', response);
        },
        (error: any) => {
          console.log('Error a efetuar requisicao', error);
          // this.showLoadingView();
        }
      );
  }

  onPagamento() {
    this.pagamentosRequest = {
      pagamentoRequest: this.PagamentoForm.value,
    };

   // this.showLoadingView();
    this.pagamentosService
    .create(this.pagamentosRequest)
    .pipe(takeUntil(this.destroySubject)) // Garante a desinscrição para evitar memory leaks
    .subscribe({
      next: (response: any) => {
        const messageType = response.success ? 'success' : 'info';

        const title = response.success ? 'Sucesso' : 'Atenção!';

      response.success? this.toastr.success(`${response.message}`, 'Sucesso'):this.toastr.error(`${response.message}`, title);
      this.carregaDados();
     // this.closeModal();
        this.handleResponse(title, response.message, messageType);
      },
      error: () => {
        this.handleResponse(
          'Erro',
          'Ocorreu um erro ao realizar o pagamento. Tente novamente.',
          'error'
        );
      },
    });

  }
  async pagamentoModificado(Factura: any) {

    const Recibo = Factura || '';
    const valor = this.cp.transform(
      this.PagamentoForm.get('ValorPago')?.value,
      'Kz ',
      'symbol',
      '1.2-2'
    ) || '';

    const confirmResult = await Swal.fire({
      title: `Deseja efetuar o pagamento da Factura nº. ${Recibo}`,
      text: `Total: ${valor}`,
      icon: 'question',
      showCancelButton: true,
      confirmButtonColor: '#3085d6',
      cancelButtonColor: '#d33',
      confirmButtonText: 'Emitir',
      cancelButtonText: 'Cancelar',
    });

    if (!confirmResult.isConfirmed) return;

    try {
      // Realiza o pagamento
      this.onPagamento();

      // Exibe opções após pagamento
      const optionsResult = await this.showPostPaymentOptions(Recibo, valor);
      this.abrirTipoRecibo(optionsResult,Recibo);
      this.carregaDados();

    } catch (error) {
      console.error('Erro ao realizar o pagamento', error);
      await this.showMessage(
        'Erro',
        'Ocorreu um erro ao realizar o pagamento. Tente novamente',
        'error'
      );
    }
  }

  async imprimirRecibo(Factura: any) {
    const Recibo = Factura || '';
    const valor = this.cp.transform(
      this.PagamentoForm.get('ValorPago')?.value,
      'Kz ',
      'symbol',
      '1.2-2'
    ) || '';
    try {
      // Exibe opções após pagamento
      const optionsResult = await this.showPostPaymentOptions(
        Recibo,
        this.valorRecebido
      );
console.log(optionsResult);
      this.abrirTipoRecibo(optionsResult, Recibo);
    } catch (error) {
      console.error('Erro ao realizar o abrir o recibo', error);
      await this.showMessage(
        'Erro',
        'Ocorreu um erro ao abrir o recibo. Tente novamente',
        'error'
      );
    }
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
        await this.reportserver
          .enviarFacturaViaEmail(Recibo, email)
          .pipe(takeUntil(this.destroySubject))
          .toPromise();
        Swal.fire(`Email enviado para: ${email}`);
      }
    }
  }
  // Método auxiliar para exibir opções após o pagamento
  private async showPostPaymentOptions(Recibo: string, valor: string) {
    const result = await Swal.fire({
      title: `Factura ${Recibo}`,
      text: `Total Pago: ${valor}`,
      icon: 'success',
      showCancelButton: true,
      showDenyButton: true,
      confirmButtonColor: 'green',
      cancelButtonColor: '#6c757d',
      denyButtonColor: 'red',
      confirmButtonText: '<i class="fa fa-print"></i> Imprimir',
      denyButtonText: '<i class="fa fa-file-pdf"></i> Download PDF',
      cancelButtonText: '<i class="fa fa-envelope"></i> Enviar/E-mail',
    });

    if (result.isConfirmed) return 'print';
    if (result.isDenied) return 'pdf';
    return 'email';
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
    const { value: email } = await Swal.fire({
      title: 'Informe o e-mail',
      input: 'email',
      inputLabel: 'Digite o e-mail para envio do recibo',
      inputPlaceholder: 'exemplo@dominio.com',
    });
    return email || null;
  }
  private handleResponse(title: string, message: string, type: SweetAlertIcon): void {
    this.showMessage(title, message, type).then(() => {
      this.closeModal();
    });
  }

  // Método para fechar o modal

  onUpdateCheckin() {
    this.hospedagemUpdate = {
      dataAbertura: this.CheckinForm.get('dataAbertura')?.value,
      previsaoFechamento: this.addDays(
        this.CheckinForm.get('previsaoFechamento')?.value,
        1
      ),
      tipoHospedagensId: this.novoDado.checkins.hospedagem[0].tipoHospedagensId,
      empresasId: this.novoDado.checkins.hospedagem[0].empresasId,
      motivoViagensId: this.novoDado.checkins.hospedagem[0].motivoViagensId,
      valorDiaria: this.novoDado.checkins.hospedagem[0].valorDiaria,
      quantidadeCrianca: this.CheckinForm.get('quantidadeCrianca')?.value,
      quantidadeHomens: this.CheckinForm.get('quantidadeHomens')?.value,
      quantidadeMulheres: this.CheckinForm.get('quantidadeMulheres')?.value,

      apartamentosId: this.novoDado.id,
      idCliente: this.novoDado.checkins.hospedes[0].clientesId,
      id: this.novoDado.checkins.hospedagem[0].id,
    };

    /*     this.valorRecebido = this.novoDado.checkins.situacaoDoPagamento != 'Pendente'
    ? this.novoDado.checkins.pagamentos[0]?.valor ?? 0
    : 0; */

    this.showLoadingView();
    this.hospedagemService
      .update(this.hospedagemUpdate)
      .pipe(takeUntil(this.destroySubject))
      .subscribe(
        () => {
          this.showMessage(
            'Sucesso',
            ' Checkin realizado com sucesso',
            'success'
          ).then(() => this.activeModal.close('Update click'));
          this.carregaDados();
        },
        (error: any) => {
          // Verifica se o erro contém uma mensagem ou detalhes
          const errorMessage =
            error?.errors?.message || error?.message || 'Erro desconhecido';
          this.showMessage('Erro', errorMessage, 'error').then(() =>
            this.activeModal.close('Update click')
          );
          console.error('Erro ao atualizar check-in:', error); // Para debugar o objeto completo
        }
      );
  }
  onCheckOut() {
    console.log(this.checkout);

    this.showLoadingView();
    this.checkinService
      .checkout(this.checkout)
      .pipe(takeUntil(this.destroySubject))
      .subscribe({ next:
        (response: any) => {
        const title = response.success ? 'Sucesso' : 'Atenção!';
        this.handleResponse(title, response.message, 'success');


    //  response.success? this.toastr.success(`${response.message}`, 'Sucesso'):this.toastr.warning(`${response.message}`, title);
        Swal.hideLoading();
        Swal.close();
        this.carregaDados();

        },
        error: (err)  => {
          console.log('Erro no Checkout:', err);
          console.error('Erro capturado no componente:', err);
         /*  const errorMessage =
            error?.error?.Errors?.[0]?.Message ||
            error?.error?.Message ||
            error.message ||
            'Erro inesperado.';
 */
          // Extraia a mensagem de erro corretamente
        /*   const errorMessage =
            error.?.Errors?.[0] || error.error?.Message || 'Erro inesperado.';
          console.error('Erro no Checkout:', errorMessage); */


          // Exiba a mensagem de erro no componente
         /*  this.handleResponse(
            'Erro',
            err,
            'error'
          ); */
        },
      }

      )

  }

  onSubmit() {
  }



  confirmBox() {
    Swal.fire({
      title: 'Are you sure want to remove?',
      text: 'You will not be able to recover this file!',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonText: 'Yes, delete it!',
      cancelButtonText: 'No, keep it',
    }).then((result) => {
      if (result.value) {
        Swal.fire(
          'Deleted!',
          'Your imaginary file has been deleted.',
          'success'
        );
      } else if (result.dismiss === Swal.DismissReason.cancel) {
        Swal.fire('Cancelled', 'Your imaginary file is safe :)', 'error');
      }
    });
  }

  open(content: any) {
    this.modalService
      .open(content, {
        ariaLabelledBy: 'modal-basic-title',
        windowClass: 'custom-class',
      })
      .result.then(
        (result) => {
          this.closeResult = `Closed with: ${result}`;
        },
        (reason) => {
          this.closeResult = `Dismissed ${this.getDismissReason(reason)}`;
        }
      );
  }


  carregaDados() {
    this.facturaEmpresaService
      .loadById(this.FacturaEmpresaId)
      .pipe(takeUntil(this.destroySubject))
      .subscribe({
        next: (message: any) => this.processarDados(message),
        error: (err) => this.tratarErro(err),
      });
  }

private processarDados(message: any): void {
    const dados = message.data;
    console.log(dados);

    this.novoDado = dados;
    const { checkins } = dados;

    this.pagamentos = checkins.pagamentos ?? [];
    this.isPago = checkins.situacaoDoPagamento ?? 'Pendente';
    this.hospedagem = checkins.hospedagem ?? [];

    if (this.isPago !== 'Pendente') {
      this.totalPagamentos = this.pagamentos.reduce((acc, pagamento) => acc + (pagamento.valor ?? 0), 0);
      this.valorRecebido = this.totalPagamentos ?? 0;
    } else {
      this.valorRecebido = 0;
    }

    this.preencherFormularios(checkins);
    this.configurarCheckout(checkins);

    this.hospedagemUpdate.dataAbertura = checkins.dataAbertura;
    this.hospedes = checkins.hospedes?.[0] ?? null;

    console.log(this.hospedagem, this.hospedes);
  }
  loadAuxTables1(){

    this.tipoHospedagemService
    .loadAll({}).pipe(takeUntil(this.destroySubject))
    .subscribe(
      (response: any) => {
        this.tipoHospedagens = response.data;
      },
      (error) => {
        console.log('Error on request', error);
      }
    );

  this.motivoViagemService
    .loadAll({}).pipe(takeUntil(this.destroySubject)).subscribe(
      (response: any) => {
        this.motivoViagens = response.data;
      },
      (error) => {
        console.log('Error on request', error);
      }
    );
  this.tiposPagamentosService
    .loadAll({}).pipe(takeUntil(this.destroySubject)).subscribe(
      (response: any) => {
        this.tiposPagamentos = response.data;
        console.log('Tipos de Pagamentos:', this.tiposPagamentos);
      },
      (error) => {
        console.log('Error on request', error);
      }
    );
    this.empresaService
    .loadAll({}).pipe(takeUntil(this.destroySubject)).subscribe(
      (response: any) => {
        this.empresas = response.data;
      },
      (error) => {
        console.log('Error on request', error);
      }
    );
  }

  loadAuxTables() {
    const services = [
      { service: this.tipoHospedagemService, target: 'tipoHospedagens' },
      { service: this.motivoViagemService, target: 'motivoViagens', log: true },
      { service: this.tiposPagamentosService, target: 'tiposPagamentos', log: true },
      { service: this.empresaService, target: 'empresas' },
    ];

    services.forEach(({ service, target, log }) =>
      this.loadData(service, target, log)
    );
  }

  private loadData(service: any, target: string, log: boolean = false): void {
    service
      .loadAll({})
      .pipe(takeUntil(this.destroySubject))
      .subscribe({
        next: (response: any) => {
          this[target] = response.data;
          if (log) {
            console.log(`${target}:`, response.data);
          }
        },
        error: (err: any) => {
          console.error(`Error loading ${target}:`, err);
        },
      });
  }


  loadMatricula() {
    //  this.showLoadingView();

    this.mensalidadeService
      .loadByIdMatricula(this.Idmatricula)
      .pipe(takeUntil(this.destroySubject))
      .subscribe(
        (response: any) => {
          this.localmensalidade = response;
          this.mensalidade = response;
          if (this.localmensalidade && this.localmensalidade.length) {
            this.collectionSize = this.localmensalidade.length;
          }
          this.dadosdoaluno();
          this.showContentView();
        },
        (error: any) => {
          console.log('Error a efetuar requisicao', error);
          // this.showLoadingView();
        }
      );
  }

  param() {
    this.paramService
      .loadAll({})
      .pipe(takeUntil(this.destroySubject))
      .subscribe(
        (response: any) => {
          console.log('Parametros carregados', response.data[0].tipoRecibo);
          this.tipoRecibo = response.data.tipoRecibo;
        },
        (error: any) => {
          console.log('Error on request', error);
        }
      );
  }

  AnularPagamento(dados: any, Tipo: number) {
    //  let Recibo = 'FR ' + this.aluno.Anolectivo + '/' + Factura;
    let titulo = 'Anular';
    let Doc = '0';

    titulo = Tipo == 1 ? 'Eliminar' : 'Anular';
    /*  if(Tipo == 1){
      titulo= "Eliminar";
    }else{
      titulo= "Anular";
    }
 */

    if (dados.Situacao == 'ABERTA') {
      Doc = '0';
    } else {
      Doc = dados.MovimentosCaixas.Documento;
    }

    Swal.fire({
      title: 'Deseja ' + titulo + ' a Factura nº. ' + Doc, //this.mensalidadeService.getTotalPrice(),
      text:
        'Total: ' +
        this.cp.transform(dados.ValorApagar, 'Kz ', 'symbol', '1.2-2'),
      icon: 'question',
      showCancelButton: true,
      confirmButtonColor: '#3085d6',
      cancelButtonColor: '#d33',
      confirmButtonText: titulo,
      cancelButtonText: 'Cancelar',
    }).then((result) => {
      if (result.isConfirmed) {
        /*         let idMensalidade = 0;

        idMensalidade = Tipo==0? dados.IdMensalidade : 0; */

        this.mensalidadeService
          .ApagarPagamento(dados.IdMensalidade, Doc, Tipo)
          .pipe(takeUntil(this.destroySubject))
          .subscribe(
            () => {
              this.loadMatricula();
              this.filtrarMensalidade('161');
              this.showMessage(
                'success',
                'Processo de ' + titulo + ' realizado com sucesso',
                'success'
              ).then(() => this.activeModal.close('Save click'));
            },
            (error: any) => {
              console.log('Error create Matricula', error);
              this.showMessage(
                'Erro',
                'Ocorreu um erro ao ' + titulo + ' o pagamento Tente novamente',
                'error'
              ).then(() => this.activeModal.close('Save click'));
            }
          );
      }
    });
  }

  // Helper method for payment icons
  getPaymentIcon(paymentType: string): string {
    const type = paymentType?.toLowerCase();
    if (type?.includes('dinheiro') || type?.includes('cash')) return 'money-bill';
    if (type?.includes('cartão') || type?.includes('card')) return 'credit-card';
    if (type?.includes('transferência') || type?.includes('transfer')) return 'university';
    if (type?.includes('cheque')) return 'file-invoice';
    if (type?.includes('pix')) return 'qrcode';
    return 'credit-card';
  }

  // Helper method for status badge classes
  getStatusClass(status: string): string {
    const statusLower = status?.toLowerCase();
    if (statusLower === 'pendente') return 'pendente';
    if (statusLower === 'pago') return 'pago';
    if (statusLower === 'parcial') return 'parcial';
    return 'pendente';
  }

  public async showMessage(title: string, message: string, type: SweetAlertIcon): Promise<any> {
    return Swal.fire(title, message, type);
  }

  public closeModal(): void {
    this.activeModal.close('Save click');
  }

  private getDismissReason(reason: any): string {
    if (reason === ModalDismissReasons.ESC) {
      return 'by pressing ESC';
    } else if (reason === ModalDismissReasons.BACKDROP_CLICK) {
      return 'by clicking on a backdrop';
    } else {
      return `with: ${reason}`;
    }
  }

   private preencherFormularios(checkins: any): void {
    const hospedagemAtual = checkins.hospedagem?.[0] ?? {};
    const hospedeAtual = checkins.hospedes?.[0] ?? {};

    this.CheckinForm.patchValue({
      apartamentosId: hospedagemAtual.apartamentos?.id ?? null,
      clientesId: hospedeAtual.clientesId ?? null,
      dataAbertura: checkins.dataEntrada ?? null,
      previsaoFechamento: hospedagemAtual.previsaoFechamento ?? null,
      tipoHospedagensId: hospedagemAtual.tipoHospedagensId ?? null,
      empresasId: hospedagemAtual.empresasId ?? null,
      motivoViagensId: hospedagemAtual.motivoViagensId ?? null,
      hospede: hospedeAtual.clientes?.nome ?? null,
      valorDiaria: hospedagemAtual.valorDiaria ?? null,
    });

    this.PagamentoForm.patchValue({
      CheckinsId: checkins.id ?? null,
      HospedesId: hospedeAtual.id ?? null,
      Valor: checkins.valorTotalFinal ?? null,
    });
  }

  private configurarCheckout(checkins: any): void {
    const hospedeAtual = checkins.hospedes?.[0] ?? {};

    this.checkout = {
      checkinsId: checkins.id ?? null,
      checkOutDate: new Date(),
      hospedesId: hospedeAtual.id ?? null,
    };
  }

  private tratarErro(err: any): void {
    console.error('Erro ao carregar dados:', err);
    // Exemplo: Notificar o usuário com uma mensagem de erro
  }


  ngOnDestroy() {
    // Unsubscribe from all observables
    this.destroySubject.next();
    this.destroySubject.complete();
  }
}

