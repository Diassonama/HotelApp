import { Component, OnInit, ViewChild, Injector, Input, inject } from '@angular/core';
import { Matricula, Mensalidade } from '@core/models/index';
import {
  NgbModal,
  ModalDismissReasons,
  NgbActiveModal,
  NgbDateStruct,
  NgbModalOptions,
} from '@ng-bootstrap/ng-bootstrap';
import { ActivatedRoute, Router } from '@angular/router';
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
} from '../../core/models/index'  // '@core/models/index';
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
  ParamService,
  NotificationService,ImpressaoService
} from '../../core/services/index';


import {
   EmpresaSaldoService
} from '../../core/services/index';


//import { Component, OnInit, ViewChild } from '@angular/core';
import {
  HttpClient,
  HttpErrorResponse,
  HttpParams,
} from '@angular/common/http';
import { environment } from '@env';
import { BasePage } from '@shared/base-page';
import Swal, { SweetAlertIcon } from 'sweetalert2';
import { DomSanitizer } from '@angular/platform-browser';
import { ReportComponent } from '@component/index';
import { CurrencyPipe } from '@angular/common';
import { Publico } from '@shared/publico';
import { FormValidations } from '@shared/form-validations';
import { CustomvalidationService } from '@shared/customvalidation.service';
import { SwalService } from '../../shared/services/swal.service';
import {
  state,
  style,
  transition,
  trigger,
  animate,
} from '@angular/animations';
import { MatDatepickerInputEvent } from '@angular/material/datepicker';
import { ChangeDetectorRef } from '@angular/core';
import { AberturaCaixaComponent } from '@component/caixa/abertura-caixa/abertura-caixa.component';
import { MatDialog } from '@angular/material/dialog';
import { ToastrService } from 'ngx-toastr';
import { ReciboService } from '@core/services/recibo.service';
import { HotelEventsService } from '../../core/services/hotel-events.service';

//import { AberturaCaixaComponent } from '@component/caixa/abertura-caixa/abertura-caixa.component';
//import { AberturaCaixaComponent } from '@components/AberturCaixa/abertura-caixa.component';
//import { parseISO, formatISO } from 'date-fns';

declare var $: any;

const fullUrl = `${environment.API_URL_BASE}${environment.API_URL_PATH}`;
@Component({
  selector: 'app-home',
  templateUrl: './home.component.html',
  styleUrls: ['./home.component.scss'],
  animations: [
    trigger('collapse', [
      state('expanded', style({ height: '*', opacity: 1 })),
      state('collapsed', style({ height: '0px', opacity: 0 })),
      transition('expanded <=> collapsed', [animate('300ms ease-in-out')]),
    ]),
  ],
})
export class HomeComponent extends BasePage implements OnInit {
  [x: string]: any;

  // 🇦🇴 Configuração de localização para Angola
  private readonly ANGOLA_LOCALE = 'pt-AO';

  // 🇦🇴 Método para formatação de datas em padrão angolano
  private formatDateAO(date: Date): string {
    return date.toLocaleDateString(this.ANGOLA_LOCALE, {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric'
    });
  }

  // 🇦🇴 Método para formatação de datas com hora em padrão angolano
  private formatDateTimeAO(date: Date): string {
    return date.toLocaleString(this.ANGOLA_LOCALE, {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  }

  _saldo: any;
  novoDado: any;
  apartamentoStatus: any;
  _valorMaxSaldo: number = 0;
  private destroySubject: Subject<void> = new Subject();
  constructor(
    injector: Injector,
    private _formBuilder: FormBuilder,
    //  private activeModal: NgbActiveModal,
    private utilservice: UtilsService,
    private paramService: ParamService,
    private dataService: DataService,
    private toastr: ToastrService,
    private userService: AuthService,
    private notification: NotificationService,
    private apartamentoService: TurmaService,
    private impressaoService: ImpressaoService,
    private matriculaservice: MatriculaService,
    private tiposPagamentosService: TipoPagamentosService,
    private checkinService: CheckinService,
    private mensalidadeService: MensalidadeService,
    private motivoViagemService: MotivoViagemService,
    private modalService: NgbModal,
    private customValidator: CustomvalidationService,
    private pagamentosService: PagamentosService,
    private currentRoute: ActivatedRoute,
    private tipoHospedagemService: TipoHospedagemService,
    private hospedagemService: HospedagemService,
    private clienteService: ClienteService,
    private empresaService: EmpresaService,
    private empresaSaldoService: EmpresaSaldoService,
    private route: Router,
    private cp: CurrencyPipe,
    private alunoservice: AlunoService,
    private caixaService: CaixaService,
    public activeModal: NgbActiveModal,
    private dialog: MatDialog,
    private reportserver: ReportServerService,
    protected sanitizer: DomSanitizer,
    private publico: Publico,
    private http: HttpClient,
    private reciboService: ReciboService,
    private hotelEvents: HotelEventsService
  ) {
    super(injector);

    //  this.dadosdoaluno();
    this._valorMaxSaldo = 0;
    // this.caixa();
    this.modalOptions = {
      backdrop: 'static',
      backdropClass: 'customBackdrop',
    };
  }

  isCollapsed = true;
  @Input() public dadosRecebidos: any;

  toggleCollapse() {
    this.isCollapsed = !this.isCollapsed;
  }
  //@ViewChild('leftSidebar') leftSidebar: SidebarComponent;
  //  @ViewChild('rightSidebar') rightSidebar: SidebarComponent;
  @ViewChild('content', { static: false }) AberturaCaixComponet;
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
    ValorPago: ['', [Validators.required, Validators.min(0.01)]],
    DataPagamento: [new Date(), Validators.required],
    TipoPagamentosId: ['', Validators.required],
    Observacao: [''],
    UsarSaldoEmpresa: [false],
    EmpresaId: [''],
    Origem: ['Diarias'],
    OrigemId: [''],
    // ValorSaldoEmpresa removido do formulário - será gerenciado por ngModel
  });

  // Propriedades para saldo da empresa
  saldoEmpresaDisponivel: number = 0;
  empresaHospedeSelecionado: any = null;
  usandoSaldoEmpresa: boolean = false;
  valorSaldoEmpresaInput: number = 0;

  // Método para atualizar o valor do saldo quando o usuário digita
  onValorSaldoChange(valor: number): void {
    // Limitar o valor ao máximo disponível
    if (valor > this.saldoEmpresaDisponivel) {
      this.valorSaldoEmpresaInput = this.saldoEmpresaDisponivel;
    } else if (valor < 0) {
      this.valorSaldoEmpresaInput = 0;
    } else {
      this.valorSaldoEmpresaInput = valor;
    }

    // Sincronizar com ValorPago quando estiver usando saldo da empresa
    if (this.usandoSaldoEmpresa) {
      this.PagamentoForm.patchValue({
        ValorPago: this.valorSaldoEmpresaInput.toString()
      }, { emitEvent: false });
    }

    this.calcularValorRestante();
  }

  // Método para sincronizar ValorPago com valorSaldoEmpresaInput quando usar saldo da empresa
  onValorPagoInputChange(): void {
    if (this.usandoSaldoEmpresa) {
      const valorPago = parseFloat(this.PagamentoForm.get('ValorPago')?.value) || 0;

      // Limitar ao saldo disponível
      if (valorPago > this.saldoEmpresaDisponivel) {
        this.valorSaldoEmpresaInput = this.saldoEmpresaDisponivel;
        this.PagamentoForm.patchValue({
          ValorPago: this.saldoEmpresaDisponivel.toString()
        }, { emitEvent: false });
      } else {
        this.valorSaldoEmpresaInput = valorPago;
      }
    }
  }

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
  ApartamentoId: any;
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

  saldo: any = {
    IdAluno: null,
    Valor: 0,
    TipoMovimento: null,
    Documento: null,
  };
  CaixaId: any;

  multa: any = {
    IdMatricula: null,
    IdMes: 0,
    ValorApagar: 0,
  };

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

  modalOptions: NgbModalOptions;

  ngOnInit(): void {
    console.log('🏠 Home Component Iniciado');

    // 🔧 ACESSO GLOBAL PARA TESTES (apenas em desenvolvimento)
    (window as any).homeComponent = this;
    (window as any).fixBug = () => this.fixDateBug();
    (window as any).testProd = () => this.testProduction();
    (window as any).forceTest = () => this.forceTest();
    console.log('🔧 Métodos de teste disponíveis globalmente:');
    console.log('   - fixBug() - Corrige o bug atual');
    console.log('   - testProd() - Teste completo');
    console.log('   - forceTest() - Teste forçado');

    this.publico.verificaLincenca();
    this.param();
   // this.caixa();
    this.ApartamentoId = this.currentRoute.snapshot.paramMap.get('id');

    // Carrega dados e após completar, executa atualização silenciosa
    this.carregaDados();

    // Teste de cálculo de datas para debug
    // this.testDateCalculation();

    // Listener para mudanças na data de abertura
    this.CheckinForm.get('dataAbertura')?.valueChanges.subscribe((startDate) => {
      if (startDate) {
        console.log('🎯 SOLUÇÃO DEFINITIVA ATIVA - Data mudou:', startDate.toLocaleDateString(this.ANGOLA_LOCALE));
        console.log('🎯 Dia original:', startDate.getDate());

        // MÉTODO DEFINITIVO: Usar componentes de data
        const year = startDate.getFullYear();
        const month = startDate.getMonth();
        const day = startDate.getDate();

        console.log('🎯 Componentes extraídos:', { year, month, day });

        // Criar data de previsão exatamente 1 dia depois
        const previsaoDate = new Date(year, month, day + 1, 12, 0, 0, 0);

        console.log('🎯 Previsão criada:', previsaoDate.toLocaleDateString(this.ANGOLA_LOCALE));
        console.log('🎯 Dia previsão:', previsaoDate.getDate());

        // Definir no formulário
        this.CheckinForm.get('previsaoFechamento')?.setValue(previsaoDate, { emitEvent: false });

        console.log('✅ PREVISÃO DEFINIDA COM SUCESSO');

        // Também chama o método legado para compatibilidade
        this.onDateChange();
      }
    });

    // Listener para mudanças na previsão de fechamento
    this.CheckinForm.get('previsaoFechamento')?.valueChanges.subscribe((endDate) => {
      if (endDate) {
        console.log('Previsão de Fechamento Alterada:', endDate);
        this.updatePrevisaoFechamento(endDate);
      }
    });

    // Verificação de caixa apenas quando necessário
    if (this.CaixaId === 0) {
      // this.verificarCaixa();
    }

    //  this.loadMatricula();
  }
  dateRange: any; //{ start: null, end: null };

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

  ngAfterViewInit() {
    this.caixaService.caixaAtual({}).subscribe({
      next: (data: any) => {
        console.log(data);
        this.CaixaId = data;

        if (data === 0) {
          //this.abrirModalAberturaCaixa();
          this.abrirCaixa()
        }
      },
      error: (err) => {
        console.error('Erro ao buscar caixa atual:', err);
      },
    });
  }

  abrirRecibo(checkinId: number): void {
    this.reciboService.abrirRecibo(checkinId);
  }

  abrirNotaHospedagem(checkinId: number): void {
    this.reciboService.abrirNotaHospedagem(checkinId);
  }

  baixarRecibo(checkinId: number): void {
    this.reciboService.baixarRecibo(checkinId);
  }

  baixarNotaHospedagem(checkinId: number): void {
    this.reciboService.baixarNotaHospedagem(checkinId);
  }
  private abrirModalAberturaCaixa() {
    this.modalService
      .open(AberturaCaixaComponent, {
        backdrop: 'static',
        size: 'md',
        keyboard: false,
        centered: true,
      })
      .result.then(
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

     openLg() {

    this.caixaService.caixaAtual({}).subscribe((data: any) => {
      console.log(data);
      this.CaixaId = data;
if (data === 0 ) {

    this.modalService.open(AberturaCaixaComponent, { backdrop: 'static',size: 'md', keyboard: false, centered: true }
    ).result.then((result) => {
      this.closeResult = `Closed with: ${result}`;
      console.log('Modal close result', this.closeResult);
    },
      (reason) => {
        this.closeResult = `Dismissed ${this.getDismissReason(reason)}`;
        console.log('Modal close result', this.closeResult);
      }
    );


}
})
}



  abrirTipoRecibo2(tipo: any, Recibo: any) {
    if (tipo === 'print') {
      this.printOrOpenPdf(Recibo, 'Print'); // Função para imprimir
    } else if (tipo === 'pdf') {
      this.printOrOpenPdf(Recibo, 'Open'); // Função para abrir PDF
    } else if (tipo === 'email') {
      this.enviarReciboPorEmail(Recibo); // Função para enviar o recibo por e-mail
    }
  }

  onInputChange(value: string) {
    // Remove caracteres não numéricos
    let numericValue = Number(value.replace(/\D/g, '')) / 100;

    // Atualiza o valor real sem formatação
    this.valor = numericValue;

    // Formata o valor
    this.valorFormatado = this.currencyPipe.transform(numericValue, 'BRL', 'symbol', '1.2-2') || '';
  }
  onValorPagoChange(event: any) {
    // Método removido - usando apenas onKeyDown para controle
  }  /**
   * Controla quais teclas são permitidas no input de valor
   */
  onKeyPress(event: KeyboardEvent): boolean {
    const charCode = event.which ? event.which : event.keyCode;
    const charStr = String.fromCharCode(charCode);

    console.log('Tecla pressionada:', charCode, 'Caractere:', charStr);

    // Permite teclas de controle: backspace, delete, tab, escape, enter, setas
    if (charCode === 8 || charCode === 9 || charCode === 27 || charCode === 13 ||
        charCode === 46 || // delete
        (charCode >= 35 && charCode <= 40)) { // home, end, left, right, up, down
      return true;
    }

    // Permite números (0-9)
    if (charCode >= 48 && charCode <= 57) {
      return true;
    }

    // Permite ponto decimal (.) - código 190 ou 110 (teclado numérico)
    if (charCode === 190 || charCode === 110 || charStr === '.') {
      const currentValue = (event.target as HTMLInputElement).value;
      // Só permite se não houver ponto já
      if (currentValue.indexOf('.') === -1) {
        return true;
      }
    }

    // Bloqueia todas as outras teclas
    console.log('Tecla bloqueada:', charCode, charStr);
    event.preventDefault();
    return false;
  }

  /**
   * Método alternativo usando keydown em vez de keypress
   */
  onKeyDown(event: KeyboardEvent): boolean {
    const key = event.key;

    console.log('KeyDown - Key:', key, 'Code:', event.code);

    // Lista de teclas sempre permitidas
    const alwaysAllowed = [
      'Backspace', 'Delete', 'Tab', 'Escape', 'Enter',
      'ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown',
      'Home', 'End', 'Control', 'Alt', 'Shift'
    ];

    // Se for uma tecla de controle, permite
    if (alwaysAllowed.includes(key)) {
      return true;
    }

    // Se for um dígito (0-9), permite
    if (key >= '0' && key <= '9') {
      return true;
    }

    // Se for ponto decimal, verifica se já existe um
    if (key === '.') {
      const input = event.target as HTMLInputElement;
      const currentValue = input.value || '';

      // Só permite se não houver outro ponto
      if (currentValue.indexOf('.') === -1) {
        return true;
      } else {
        console.log('Ponto decimal bloqueado - já existe um');
        event.preventDefault();
        return false;
      }
    }

    // Bloqueia tudo o mais
    console.log('Tecla bloqueada:', key);
    event.preventDefault();
    return false;
  }

  /**
   * Debug para verificar o estado do formulário
   */
  debugFormState() {
    const valorPago = this.PagamentoForm.get('ValorPago')?.value;
    console.log('=== DEBUG FORM STATE ===');
    console.log('Valor no formulário:', valorPago);
    console.log('Tipo do valor:', typeof valorPago);
    console.log('Valor após removerFormatacao:', this.removerFormatacao(valorPago));
    console.log('Formulário completo:', this.PagamentoForm.value);
    console.log('========================');
  }

  noprint(factura: any){
  const valor = this.cp.transform(this.valorRecebido, 'Kz ', 'symbol',  '1.2-2');

    this.impressaoService.imprimirRecibo(
      factura, // A fatura que será usada
      this.valorRecebido
      , // O valor pago
      this.abrirTipoRecibo.bind(this) // Callback que será chamado para processar o recibo
    );
  }
  /*  balanco() {
    this.modalService.open(AberturaCaixaComponent, {
      ariaLabelledBy: 'modal-basic-title', size: 'md',
    })
    .result.then((result) => {
      this.closeResult = `Closed with: ${result}`;
      console.log('Modal close result', this.closeResult);
    },
      (reason) => {
        this.closeResult = `Dismissed ${this.getDismissReason(reason)}`;
        console.log('Modal close result', this.closeResult);
      }
    );
  } */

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
    console.log('modal');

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

/*   updatePrevisaoFechamento(previsaoFechamento: any) {
    this.hospedagemUpdate.previsaoFechamento = previsaoFechamento;
  } */
  updatePrevisaoFechamento(previsaoFechamento: Date) {
   // this.hospedagemUpdate.previsaoFechamento = previsaoFechamento;
return previsaoFechamento ? previsaoFechamento.toISOString().substring(0, 10) : null;

  }


  updatedataAbertura(dataAbertura: any) {
    this.hospedagemUpdate.dataAbertura = dataAbertura;
  }

  // Método DEFINITIVO para lidar com mudanças de data (corrige problema do Mat Date Picker)
  onDateChange(): void {
    const dataAbertura = this.CheckinForm.get('dataAbertura')?.value;

    if (dataAbertura) {
      console.log('=== SOLUÇÃO DEFINITIVA ===');
      console.log('Data original do picker:', dataAbertura);
      console.log('Data original (local):', dataAbertura.toLocaleDateString(this.ANGOLA_LOCALE));

      // SOLUÇÃO: Criar data usando getDate() em vez de operações matemáticas
      const year = dataAbertura.getFullYear();
      const month = dataAbertura.getMonth();
      const day = dataAbertura.getDate();

      console.log('Componentes extraídos:', { year, month, day });

      // Cria a previsão adicionando 1 dia aos componentes
      const previsaoFechamento = new Date(year, month, day + 1, 12, 0, 0, 0);

      console.log('Previsão calculada:', previsaoFechamento);
      console.log('Previsão (local):', previsaoFechamento.toLocaleDateString(this.ANGOLA_LOCALE));
      console.log('========================');

      // Atualiza o formulário sem triggerar o loop
      this.CheckinForm.get('previsaoFechamento')?.setValue(previsaoFechamento, { emitEvent: false });

      // Atualiza a propriedade local
      this.updatePrevisaoFechamento(previsaoFechamento);
    }
  }

  // Método para lidar com mudanças no date RANGE picker (chamado do template)
  onDateChange2(event: any): void {
    console.log('🎯 DATE RANGE PICKER EVENT:', event);
    console.log('🎯 Event target:', event.targetElement);
    console.log('🎯 Event value:', event.value);

    // Delay para garantir que o FormControl foi atualizado
    setTimeout(() => {
      const dataAbertura = this.CheckinForm.get('dataAbertura')?.value;
      const previsaoFechamento = this.CheckinForm.get('previsaoFechamento')?.value;

      console.log('🎯 Data Abertura após event:', dataAbertura);
      console.log('🎯 Previsão atual após event:', previsaoFechamento);

      if (dataAbertura) {
        const normalizedStart = this.normalizeDate(dataAbertura);
        console.log('🎯 Data Abertura normalizada:', normalizedStart.toLocaleDateString(this.ANGOLA_LOCALE));

        // Para range picker, só recalcula se mudou a data de início
        const isStartDateChange = event.targetElement?.getAttribute('formControlName') === 'dataAbertura';
        console.log('🎯 É mudança na data de início?', isStartDateChange);

        if (isStartDateChange || !previsaoFechamento) {
          console.log('🎯 Recalculando previsão de fechamento...');
          this.onDateChange();
        }
      }
    }, 100); // Aumentei o delay para range picker
  }

  // Debug: Método para verificar valores do formulário
  debugFormValues(): void {
    const dataAbertura = this.CheckinForm.get('dataAbertura')?.value;
    const previsaoFechamento = this.CheckinForm.get('previsaoFechamento')?.value;

    console.log('=== DEBUG FORM VALUES ===');
    console.log('Data Abertura (raw):', dataAbertura);
    console.log('Previsão Fechamento (raw):', previsaoFechamento);

    if (dataAbertura) {
      const normalized = this.normalizeDate(dataAbertura);
      console.log('Data Abertura (normalizada):', normalized.toLocaleDateString(this.ANGOLA_LOCALE));
      console.log('Data Abertura (ISO):', normalized.toISOString());
    }

    if (previsaoFechamento) {
      const normalizedEnd = this.normalizeDate(previsaoFechamento);
      console.log('Previsão Fechamento (normalizada):', normalizedEnd.toLocaleDateString(this.ANGOLA_LOCALE));
      console.log('Previsão Fechamento (ISO):', normalizedEnd.toISOString());
    }

    console.log('Form Valid:', this.CheckinForm.valid);
    console.log('Form Errors:', this.CheckinForm.errors);
    console.log('Timezone Offset (minutes):', new Date().getTimezoneOffset());
    console.log('========================');
  }

  // Método de teste para verificar o cálculo de datas
  testDateCalculation(): void {
    console.log('=== TESTE DE CÁLCULO DE DATAS ===');

    // Teste com data específica - simula seleção no date picker
    const testDate1 = new Date('2025-09-03');
    console.log('Teste 1 - Data string "2025-09-03":');
    console.log('Data original:', testDate1);
    console.log('Data original (local):', testDate1.toLocaleDateString(this.ANGOLA_LOCALE));
    const nextDay1 = this.addDaysToDate(testDate1, 1);
    console.log('Próximo dia:', nextDay1.toLocaleDateString(this.ANGOLA_LOCALE));

    console.log('---');

    // Teste com componentes de data
    const testDate2 = new Date(2025, 8, 3); // Setembro = 8 (0-indexed)
    console.log('Teste 2 - new Date(2025, 8, 3):');
    console.log('Data original:', testDate2);
    console.log('Data original (local):', testDate2.toLocaleDateString(this.ANGOLA_LOCALE));
    const nextDay2 = this.addDaysToDate(testDate2, 1);
    console.log('Próximo dia:', nextDay2.toLocaleDateString(this.ANGOLA_LOCALE));

    console.log('---');

    // Teste com data atual do formulário
    const formDate = this.CheckinForm.get('dataAbertura')?.value;
    if (formDate) {
      console.log('Teste 3 - Data do formulário:');
      console.log('Data do form:', formDate);
      console.log('Data do form (local):', formDate.toLocaleDateString(this.ANGOLA_LOCALE));
      const nextDay3 = this.addDaysToDate(formDate, 1);
      console.log('Próximo dia:', nextDay3.toLocaleDateString(this.ANGOLA_LOCALE));
    }

    console.log('===============================');
  }

  // Método para debug manual - pode ser chamado no console do navegador
  debugDateIssue(): void {
    console.log('=== DEBUG MANUAL DATAS ===');

    const currentDate = this.CheckinForm.get('dataAbertura')?.value;
    const currentPrevisao = this.CheckinForm.get('previsaoFechamento')?.value;

    console.log('Data atual do form:', currentDate);
    console.log('Previsão atual do form:', currentPrevisao);

    if (currentDate) {
      console.log('Tipo da data atual:', typeof currentDate);
      console.log('Data atual (toString):', currentDate.toString());
      console.log('Data atual (local):', currentDate.toLocaleDateString(this.ANGOLA_LOCALE));

      // Força o recálculo
      console.log('Forçando recálculo...');
      this.onDateChange();

      // Verifica novamente
      const newPrevisao = this.CheckinForm.get('previsaoFechamento')?.value;
      console.log('Nova previsão:', newPrevisao);
      if (newPrevisao) {
        console.log('Nova previsão (local):', newPrevisao.toLocaleDateString(this.ANGOLA_LOCALE));
      }
    }

    console.log('========================');
  }

  // Método SIMPLES para testar uma data específica
  testSpecificDate(dateString: string): void {
    console.log(`=== TESTE DEFINITIVO: ${dateString} ===`);

    // Cria a data como o Angular Material faria
    const testDate = new Date(dateString);
    console.log('Data de teste:', testDate);
    console.log('Data de teste (local):', testDate.toLocaleDateString(this.ANGOLA_LOCALE));

    // Aplica a MESMA lógica do onDateChange
    const year = testDate.getFullYear();
    const month = testDate.getMonth();
    const day = testDate.getDate();

    console.log('Componentes:', { year, month, day });

    const nextDay = new Date(year, month, day + 1, 12, 0, 0, 0);
    console.log('Próximo dia calculado:', nextDay);
    console.log('Próximo dia (local):', nextDay.toLocaleDateString(this.ANGOLA_LOCALE));

    // Teste: se selecionar dia 2, deve dar dia 3
    if (day === 2) {
      console.log('✅ TESTE: Selecionou dia 2, deve mostrar dia 3');
      console.log('Resultado:', nextDay.getDate() === 3 ? '✅ CORRETO' : '❌ ERRADO');
    }

    console.log('==============================');
  }

  // MÉTODO PARA TESTE DIRETO - chame no console: this.forceTest()
  forceTest(): void {
    console.log('🚀 TESTE FORÇADO INICIADO');

    // Testa com a data problemática
    this.testSpecificDate('2025-09-02');

    // Simula o que acontece quando usuário seleciona no picker
    const problematicDate = new Date('2025-09-02');
    console.log('🔧 Simulando seleção no picker...');
    this.CheckinForm.get('dataAbertura')?.setValue(problematicDate, { emitEvent: true });

    setTimeout(() => {
      const resultado = this.CheckinForm.get('previsaoFechamento')?.value;
      console.log('🎯 RESULTADO FINAL:', resultado?.toLocaleDateString(this.ANGOLA_LOCALE));
      console.log('🎯 Esperado: 03/09/2025, Obtido:', resultado?.toLocaleDateString(this.ANGOLA_LOCALE));
    }, 100);
  }

  // 🔍 TESTE PRODUCTION - Para usar no console: testProduction()
  testProduction(): void {
    console.log('🏭 TESTE DE PRODUÇÃO');

    // Testa cenário real
    const testDate = new Date(2025, 8, 2, 12, 0, 0); // 2 de setembro 2025, meio-dia
    console.log('📅 TESTE: Selecionando', testDate.toLocaleDateString(this.ANGOLA_LOCALE));
    console.log('📅 TESTE: Dia =', testDate.getDate());

    // Simula o que deveria acontecer
    this.CheckinForm.get('dataAbertura')?.setValue(testDate);

    // Aplica correção direta
    this.fixDateBug();

    // Verifica resultado
    setTimeout(() => {
      const previsao = this.CheckinForm.get('previsaoFechamento')?.value;
      console.log('🎯 PREVISÃO FINAL:', previsao?.toLocaleDateString(this.ANGOLA_LOCALE));
      console.log('🎯 DIA PREVISÃO:', previsao?.getDate());

      if (previsao?.getDate() === 3) {
        console.log('✅ SUCESSO! Dia 2 → Dia 3');
      } else {
        console.log('❌ ERRO! Dia 2 → Dia', previsao?.getDate());
      }
    }, 50);
  }

  // MÉTODO SIMPLIFICADO PARA CORRIGIR O BUG
  fixDateBug(): void {
    console.log('🛠️ CORREÇÃO DO BUG INICIADA');

    const currentValue = this.CheckinForm.get('dataAbertura')?.value;

    if (currentValue) {
      console.log('📅 Data atual no formulário:', currentValue.toLocaleDateString(this.ANGOLA_LOCALE));
      console.log('📅 Dia atual:', currentValue.getDate());

      // Força recálculo usando método direto
      const year = currentValue.getFullYear();
      const month = currentValue.getMonth();
      const day = currentValue.getDate();

      // Cria previsão EXATAMENTE 1 dia depois
      const nextDay = new Date(year, month, day + 1, 12, 0, 0, 0);

      console.log('📅 Previsão corrigida:', nextDay.toLocaleDateString(this.ANGOLA_LOCALE));
      console.log('📅 Dia da previsão:', nextDay.getDate());

      // Define diretamente no formulário
      this.CheckinForm.get('previsaoFechamento')?.setValue(nextDay, { emitEvent: false });

      console.log('✅ CORREÇÃO APLICADA');
    } else {
      console.log('❌ Nenhuma data encontrada no formulário');
    }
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
 /*  caixa() {
    this.caixaService.caixaAtual({}).subscribe((data: any) => {
      console.log(data);
      this.CaixaId = data;
    });
  } */

  printOrOpenPdf(id: string, tipo: string) {
    console.log(id);

    this.reportserver.getInvoiceHotel(id).subscribe((data: any) => {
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

  adjustToLocalTimezone(date: Date): Date {
    const offset = date.getTimezoneOffset(); // Diferença em minutos do UTC
    return new Date(date.getTime() - offset * 60000); // Subtrai o offset
  }


  // Função para adicionar dias a uma data (corrigida para evitar problemas de fuso horário)
  addDays(date: Date, days: number): Date {
    // Cria uma nova data para evitar mutação
    const result = new Date(date);

    // Ajusta para o meio-dia para evitar problemas de fuso horário
    result.setHours(12, 0, 0, 0);

    // Adiciona os dias
    result.setDate(result.getDate() + days);

    return result;
  }

  // Função para normalizar uma data (evitar problemas de fuso horário)
  normalizeDate(date: Date | string): Date {
    let normalizedDate: Date;

    if (typeof date === 'string') {
      normalizedDate = new Date(date);
    } else {
      normalizedDate = new Date(date);
    }

    // Define a hora para meio-dia para evitar problemas de fuso horário
    normalizedDate.setHours(12, 0, 0, 0);

    return normalizedDate;
  }

  // Função melhorada para adicionar dias sem problemas de fuso horário
  addDaysToDate(date: Date | string, days: number): Date {
    // Converte para Date se for string
    let baseDate: Date;
    if (typeof date === 'string') {
      baseDate = new Date(date);
    } else {
      baseDate = new Date(date.getTime()); // Cria uma cópia
    }

    // Pega os componentes da data atual
    const year = baseDate.getFullYear();
    const month = baseDate.getMonth();
    const day = baseDate.getDate();

    // Cria uma nova data com os componentes e adiciona os dias
    const newDate = new Date(year, month, day + days, 12, 0, 0, 0);

    console.log('=== ADD DAYS DEBUG ===');
    console.log('Data original:', baseDate);
    console.log('Data original (componentes):', { year, month, day });
    console.log('Dias a adicionar:', days);
    console.log('Nova data:', newDate);
    console.log('Nova data (local):', newDate.toLocaleDateString(this.ANGOLA_LOCALE));
    console.log('===================');

    return newDate;
  }

  // Método alternativo mais simples para adicionar dias
  addDaysSimple(date: Date, days: number): Date {
    const result = new Date(date);
    result.setDate(result.getDate() + days);
    return result;
  }

  // Método ainda mais robusto usando apenas os componentes da data
  addDaysSafe(date: Date | string, days: number): Date {
    let workingDate: Date;

    if (typeof date === 'string') {
      workingDate = new Date(date);
    } else {
      workingDate = date;
    }

    // Extrai ano, mês e dia
    const year = workingDate.getFullYear();
    const month = workingDate.getMonth(); // 0-11
    const day = workingDate.getDate(); // 1-31

    // Cria nova data diretamente com os componentes
    const resultDate = new Date(year, month, day + days);

    // Define horário para meio dia para evitar problemas de DST
    resultDate.setHours(12, 0, 0, 0);

    return resultDate;
  }

  getCalculadesconto() {
    if (
      this.MensalidadeForm.get('Desconto')?.value > 0 ||
      this.MensalidadeForm.get('ValorTotal')?.value > 0
    ) {
      this.desconto =
        this.MensalidadeForm.get('ValorTotal')?.value *
        (this.MensalidadeForm.get('Desconto')?.value / 100);
      this.MensalidadeForm.get('Valor')?.setValue(
        this.MensalidadeForm.get('ValorTotal')?.value -
          this.MensalidadeForm.get('ValorTotal')?.value *
            (this.MensalidadeForm.get('Desconto')?.value / 100)
      );
      // this.MensalidadeForm.get('ValorTotal')?.setValue(this.MensalidadeForm.get('Valor')?.value );
    }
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
          console.log(this.fatura);
          this.MensalidadeForm.get('InvoiceId')?.setValue(response);
          console.log('Invoice carregado com sucesso', response);
        },
        (error: any) => {
          console.log('Error a efetuar requisicao', error);
          // this.showLoadingView();
        }
      );
  }

  removerFormatacao(valorFormatado: string): number {
    if (!valorFormatado) return 0;

    // Converte string para string se necessário
    const valorStr = valorFormatado.toString();

    // Remove tudo exceto números e ponto decimal
    let valorLimpo = valorStr.replace(/[^0-9.]/g, '');

    // Garante que só existe um ponto decimal
    const pontos = valorLimpo.split('.');
    if (pontos.length > 2) {
      valorLimpo = pontos[0] + '.' + pontos.slice(1).join('');
    }

    console.log('Valor original:', valorFormatado);
    console.log('Valor limpo:', valorLimpo);
    console.log('Valor convertido:', Number(valorLimpo));

    return Number(valorLimpo) || 0;
  }
  onPagamento(): Promise<boolean> {
    return new Promise((resolve, reject) => {
      let valorFormatado = this.PagamentoForm.get('ValorPago')?.value;
      let valorNumerico = this.removerFormatacao(valorFormatado);

      //this.PagamentoForm.get('ValorPago')?.setValue(valorNumerico);

     /*  this.pagamentosRequest = {
        pagamentoRequest: this.PagamentoForm.value || {},
      }; */

      this.pagamentosRequest = {
        pagamentoRequest: {
          ...this.PagamentoForm.value,
          ValorPago: valorNumerico // Define apenas na requisição
        }
      };

      console.log("Dados do Formulario de pagamento",this.PagamentoForm.value);
      console.log("Valor de pagamento para backend", this.pagamentosRequest);
     // this.pagamentosRequest['pagamentoRequest.valorPago'] = valorNumerico;

    /*   this.pagamentosRequest = {
        pagamentoRequest: {
                  valorPago: valorNumerico
              }
      }; */
     // this.pagamentosRequest.pagamentoRequest.valorPago = valorNumerico;
      // this.showLoadingView();
      console.log(valorNumerico);

      this.pagamentosService
        .create(this.pagamentosRequest)
        .pipe(takeUntil(this.destroySubject)) // Garante a desinscrição para evitar memory leaks
        .subscribe({
          next: async (response: any) => {

            console.log('Resposta do serviço de pagamento:', response);
             // Se o pagamento foi bem-sucedido e está usando saldo da empresa
            if (response.success && this.usandoSaldoEmpresa) {
              console.log('Processando débito do saldo da empresa...');
              await this.processarDebitoSaldoEmpresa(response.data?.pagamentoId);
            }

            const messageType = response.success ? 'success' : 'info';

            const title = response.success ? 'Sucesso' : 'Atenção!';



            this.carregaDados();

            //  response.success? this.toastr.success(`${response.message}`, 'Sucesso'):this.toastr.error(`${response.message}`, title);
            //   this.carregaDados();
            //this.closeModal();

            //     this.handleResponse(title, response.message, messageType);

            // Resolve a Promise com o status de sucesso
            resolve(response.success || false);
          },
          error: (error) => {
            this.handleResponse(
              'Erro',
              'Ocorreu um erro ao realizar o pagamento. Tente novamente.',
              'error'
            );
            // Rejeita a Promise em caso de erro
            reject(error);
          },
        });
    });
  }

  // Métodos para gerenciar saldo da empresa
  onUsarSaldoEmpresaChange(value: boolean): void {
    this.usandoSaldoEmpresa = value;

    if (value && this.empresaHospedeSelecionado) {
      // Copiar o valor de ValorPago para valorSaldoEmpresaInput
      const valorPago = parseFloat(this.PagamentoForm.get('ValorPago')?.value) || 0;
      this.valorSaldoEmpresaInput = valorPago;

      this.carregarSaldoEmpresa(this.empresaHospedeSelecionado.empresasId);
    } else {
      this.valorSaldoEmpresaInput = 0;
    }

    this.calcularValorRestante();
  }  carregarSaldoEmpresa(empresaId: number): void {
    console.log("Empresa", empresaId)
    this.empresaSaldoService.getSaldoAtual(empresaId)
      .pipe(takeUntil(this.destroySubject))
      .subscribe({
        next: (response: any) => {
          this.saldoEmpresaDisponivel = response.saldo;
          this.aplicarSaldoAutomaticamente();
        },
        error: (error) => {
          console.error('Erro ao carregar saldo da empresa:', error);
          this.saldoEmpresaDisponivel = 0;
          this.toastr.error('Não foi possível carregar o saldo da empresa', 'Erro');
        }
      });
  }

  aplicarSaldoAutomaticamente(): void {
    const valorTotal = parseFloat(this.PagamentoForm.get('Valor')?.value) || 0;
    const valorJaPago = parseFloat(this.PagamentoForm.get('ValorPago')?.value) || 0;

    const valorRestante = valorTotal - valorJaPago;
    const valorSaldoAUsar = Math.min(valorRestante, this.saldoEmpresaDisponivel);

    //this.valorSaldoEmpresaInput = valorSaldoAUsar;
   // this.valorSaldoEmpresaInput = valorJaPago;


    this.calcularValorRestante();
  }  calcularValorRestante(): void {
    const valorTotal = parseFloat(this.PagamentoForm.get('Valor')?.value) || 0;
    const valorPago = parseFloat(this.PagamentoForm.get('ValorPago')?.value) || 0;
    const valorSaldo = this.usandoSaldoEmpresa ? parseFloat(this.PagamentoForm.get('ValorSaldoEmpresa')?.value) || 0 : 0;

    const valorRestante = valorTotal - valorPago - valorSaldo;

    // Se o valor restante for negativo ou zero, o pagamento está completo
    if (valorRestante <= 0) {
      // Ajustar o valor do saldo para não exceder
      const valorSaldoAjustado = valorSaldo + valorRestante;
      if (valorSaldoAjustado >= 0) {
        this.PagamentoForm.patchValue({
          ValorSaldoEmpresa: valorSaldoAjustado
        }, { emitEvent: false });
      }
    }
  }

  verificarEmpresaHospede(hospedeId: number): void {
    // Buscar informações do hóspede para verificar se tem empresa associada
   console.log('Verificando empresa para hóspede ID:', hospedeId);
    this.checkinService.loadById(this.PagamentoForm.get('CheckinsId')?.value)
      .pipe(takeUntil(this.destroySubject))
      .subscribe({
        next: (checkin: any) => {
          const hospede = checkin.hospedes?.find((h: any) => h.id === hospedeId);

          console.log('Hóspede encontrado:', hospede);
          if (hospede?.clientes?.empresasId) {
            console.log('Hóspede tem empresa associada:', hospede.clientes.empresa);
            this.empresaHospedeSelecionado = hospede.clientes;
            this.carregarSaldoEmpresa(hospede.clientes.empresasId);
            this.PagamentoForm.patchValue({
              EmpresaId: hospede.clientes.empresaId
            });
          } else {
            this.empresaHospedeSelecionado = null;
            this.usandoSaldoEmpresa = false;
            this.PagamentoForm.patchValue({
              UsarSaldoEmpresa: false,
              EmpresaId: '',
              ValorSaldoEmpresa: 0
            });
          }
        },
        error: (error) => {
          console.error('Erro ao verificar empresa do hóspede:', error);
        }
      });
  }

  private async processarDebitoSaldoEmpresa(pagamentoId?: number): Promise<void> {
    try {
      const empresaId =  this.novoDado.checkins.hospedagem[0].empresasId;     //this.PagamentoForm.get('EmpresaId')?.value;
      const valorSaldo = this.valorSaldoEmpresaInput;
console.log('Débito do saldo da empresa:', { empresaId, valorSaldo, pagamentoId });
      if (!empresaId || valorSaldo <= 0) {
        return;
      }      const hospedeId = this.PagamentoForm.get('HospedesId')?.value;
      const checkinId = this.PagamentoForm.get('CheckinsId')?.value;

      const debitoRequest = {
        empresaId: empresaId,
        valor: valorSaldo,
        descricao: `Pagamento de hospedagem - Check-in #${checkinId}${pagamentoId ? ` - Pagamento #${pagamentoId}` : ''}`,
        documento: pagamentoId ? `PAG-${pagamentoId}` : `CHK-${checkinId}`
      };
console.log('Requisição de débito:', debitoRequest);
      await this.empresaSaldoService.debitarSaldo(debitoRequest).toPromise();

      this.toastr.success(
        `Saldo de ${this.formatCurrency(valorSaldo)} debitado com sucesso da empresa`,
        'Débito Realizado'
      );

      // Resetar valores do formulário
      this.usandoSaldoEmpresa = false;
      this.saldoEmpresaDisponivel = 0;
      this.valorSaldoEmpresaInput = 0;
      this.PagamentoForm.patchValue({
        UsarSaldoEmpresa: false
      });

    } catch (error) {
      console.error('Erro ao debitar saldo da empresa:', error);
      this.toastr.warning(
        'O pagamento foi registrado, mas houve um erro ao debitar o saldo da empresa. Verifique o saldo manualmente.',
        'Atenção'
      );
    }
  }

  private formatCurrency(value: number): string {
    return new Intl.NumberFormat('pt-AO', {
      style: 'currency',
      currency: 'AOA'
    }).format(value);
  }

  private handleResponse(
    title: string,
    message: string,
    type: SweetAlertIcon
  ): void {
    this.showMessage(title, message, type).then(() => {
      this.closeModal();
      this.goToRack();
    //  this.carregaDados();

    });
  }

  // Método para fechar o modal
  private closeModal(): void {
    this.activeModal.close('Save click');
  }

  normalizeDate2(date: Date): Date {
  return new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()));
}

normalizaData(date: Date): string {
  if (!date) return '';

  // Cria uma data "pura" sem fuso horário
  const d = new Date(date);
  d.setMinutes(d.getMinutes() - d.getTimezoneOffset());

  // Retorna no formato yyyy-MM-dd
  return d.toISOString().substring(0, 10);
}


  onUpdateCheckin() {
    /*    console.log(this.CheckinForm.get('previsaoFechamento')?.value);
    console.log(this.CheckinForm.get('dataAbertura')?.value);
    const endDate = this.CheckinForm.get('previsaoFechamento')?.value;

    const newEndDate = this.addDays(endDate, 1);
    this.CheckinForm.get('previsaoFechamento')?.setValue(newEndDate); */

    // this.hospedagemUpdate.previsaoFechamento= this.CheckinForm.get('previsaoFechamento')?.value;

    this.hospedagemUpdate = {
      dataAbertura: this.CheckinForm.get('dataAbertura')?.value,
      previsaoFechamento:this.normalizaData(this.CheckinForm.get('previsaoFechamento')?.value),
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

    console.log(this.hospedagemUpdate);

    this.hospedagemService
      .update(this.hospedagemUpdate)
      .pipe(takeUntil(this.destroySubject))
      .subscribe(
        (response: any) => {
          const Tipo = response.success ? 'success' : 'warning';
          const title = response.success ? 'Sucesso' : 'Atenção!';
          this.handleResponse(title, response.message, Tipo);
          if (response.success) {
            this.hotelEvents.emit('STATUS_CHANGED', response);
            localStorage.setItem('hotel_apartment_update', JSON.stringify({ type: 'STATUS_CHANGED', timestamp: Date.now() }));
            setTimeout(() => localStorage.removeItem('hotel_apartment_update'), 1000);
          }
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
    console.log(this.CheckinForm.value);
    this.checkinService
      .checkout(this.checkout)
      .pipe(takeUntil(this.destroySubject))
      .subscribe({
        next: (response: any) => {
          const messageType = response.success ? 'success' : 'warning';
          const title = response.success ? 'Sucesso' : 'Atenção!';
          this.handleResponse(title, response.message, messageType);
          if (response.success) {
            this.hotelEvents.emit('CHECKOUT', response);
            localStorage.setItem('hotel_apartment_update', JSON.stringify({ type: 'CHECKOUT', timestamp: Date.now() }));
            setTimeout(() => localStorage.removeItem('hotel_apartment_update'), 1000);
          }
        },
        error: (err) => {
          console.log('Erro no Checkout:', err);
          console.error('Erro capturado no componente:', err);

        },
      });
  }
  goToRack() {
    this.route.navigateByUrl('/Rack'); // Navigates to the Rack route
  }
  onSubmit() {
    /*     this.mensalidadeService.getInvoceId('FR', this.aluno.Anolectivo).pipe(takeUntil(this.destroySubject)).subscribe(
      (response: any) => {
        this.fatura = response;
        this.MensalidadeForm.get('InvoiceId')?.setValue(response);
        this.parcelaMulta(response);
        console.log('Invoice carregado com sucesso', response);
      },
      (error: any) => {
        console.log('Error a efetuar requisicao', error);
      }
    ); */
  }

  async parcelaMulta(dados: any) {
    this.MensalidadeForm.get('Quantidade')?.setValue(this.totalItem);
    this.MensalidadeForm.get('Documento')?.setValue(
      'FR ' + this.aluno.Anolectivo + '/' + dados
    );
    this.MensalidadeForm.get('IdTipoDoc')?.setValue('FR');
    this.MensalidadeForm.get('Serie')?.setValue(this.aluno.Anolectivo);

    if (this.MensalidadeForm.get('Multa')?.value == 0) {
      this.MensalidadeForm.get('Multa')?.setValue(
        this.mensalidadeService.getTotalMulta()
      );
    }

    let valor = this.MensalidadeForm.get('Valor')?.value;
    let valoTotal = this.MensalidadeForm.get('ValorTotal')?.value;
    this.MensalidadeForm.get('DataPagmento')?.setValue(
      new Date(this.MensalidadeForm.get('DataPagmento')?.value).toUTCString()
    );

    if (this.MensalidadeForm.get('SaldoADescontar')?.value > 0) {
      if (
        this.MensalidadeForm.get('Saldo')?.value >=
        this.MensalidadeForm.get('ValorTotal')?.value
      ) {
        this._saldo =
          this.MensalidadeForm.get('SaldoADescontar')?.value -
          this.MensalidadeForm.get('ValorTotal')?.value;
      } else {
        this._saldo = this.MensalidadeForm.get('SaldoADescontar')?.value;
      }
    } else {
      this._saldo = 0;
    }

    if (valor < valoTotal - this.desconto - this._saldo) {
      const result = await SwalService.confirm(
        'Criar Parcela para Multa',
        'Deseja criar uma parcela para a multa pendente?',
        'Sim',
        'Não'
      );

      if (result.isConfirmed) {
        await SwalService.success('Parcela Criada', 'Parcela criada com sucesso!');
        this.multa.IdMatricula = this.Idmatricula;
        this.multa.ValorApagar = this.MensalidadeForm.get('Multa')?.value;
        this.cartItemList.forEach((m: any) => {
          this.multa.IdMes = m.Mes.IdMes;
        });
        this.MensalidadeForm.get('Multa')?.setValue(0);
        this.MensalidadeForm.get('MultaCriada')?.setValue(1);
        this.mensalidadeService
          .criarMulta(this.multa)
          .pipe(takeUntil(this.destroySubject))
          .subscribe((response) => {
            console.log(response);
            //  this.pagamento(dados);
          });
      } else {
        this.MensalidadeForm.get('Multa')?.setValue(0);
      }
      this.pagamento(dados);
    } else {
      this.pagamento(dados);
    }
  }

  calculaNovaMulta() {
    if (
      this.MensalidadeForm.get('Valor')?.value > 0 &&
      this.MensalidadeForm.get('ValorTotal')?.value > 0 &&
      this.MensalidadeForm.get('Multa')?.value > 0
    ) {
      this.MensalidadeForm.get('Valor')?.setValue(
        this.MensalidadeForm.get('Valor')?.value +
          this.MensalidadeForm.get('Multa')?.value -
          this.mensalidadeService.getTotalMulta()
      );
      this.MensalidadeForm.get('ValorTotal')?.setValue(
        this.MensalidadeForm.get('ValorTotal')?.value +
          this.MensalidadeForm.get('Multa')?.value -
          this.mensalidadeService.getTotalMulta()
      );
    } else {
      this.MensalidadeForm.get('Valor')?.setValue(
        this.mensalidadeService.getTotalPrice()
      );
      this.MensalidadeForm.get('ValorTotal')?.setValue(
        this.mensalidadeService.getTotalPrice()
      );
    }
  }

  calculaSaldo(Recibo: any) {
    console.log(this.aluno);

    this.saldo.IdAluno = this.aluno.Aluno.IdAluno;
    this.saldo.Documento = Recibo;

    if (this.MensalidadeForm.get('SaldoADescontar')?.value > 0) {
      this.saldo.Valor = this.MensalidadeForm.get('SaldoADescontar')?.value;
      this.saldo.TipoMovimento = 'S';
    } else {
      if (
        this.MensalidadeForm.get('Valor')?.value >
        this.MensalidadeForm.get('ValorTotal')?.value
      ) {
        this.saldo.Valor =
          this.MensalidadeForm.get('Valor')?.value -
          this.MensalidadeForm.get('ValorTotal')?.value;
        this.saldo.TipoMovimento = 'E';
      }
    }

    this.alunoservice
      .atualizaSaldo(this.saldo)
      .pipe(takeUntil(this.destroySubject))
      .subscribe((res) => {
        console.log(res);
      });
  }

  async pagamentoModificado(Factura: any) {

    const Recibo = Factura;
   /*  const valor = this.cp.transform(
      this.PagamentoForm.get('ValorPago')?.value,
      'Kz ',
      'symbol',
      '1.2-2'
    ); */
    const valor =  this.PagamentoForm.get('ValorPago')?.value;

    const confirmResult = await SwalService.confirmPayment({
      invoiceNumber: Recibo,
      totalAmount: valor,
      customerName: this.hospedes?.clientes?.nome
    });

    if (!confirmResult.isConfirmed) return;

    try {
      // Realiza o pagamento
      const pagamentoSucesso = await this.onPagamento();

      if (pagamentoSucesso) {
        // Fecha a modal após pagamento bem-sucedido
        $('#exampleModalCenter').modal('hide');

        // Exibe opções após pagamento (só executa se pagamento foi bem-sucedido)
        const optionsResult = await this.showPostPaymentOptions(Recibo, valor);
        this.abrirTipoRecibo(optionsResult, Recibo);

        //    this.carregaDados();
        /*   this.loadMatricula(); */
        // this.mensalidadeService.removeAllCart();
      } else {
        await SwalService.error(
          'Pagamento não realizado',
          'O pagamento não foi processado com sucesso. Verifique os dados e tente novamente.'
        );
      }
    } catch (error) {
      console.error('Erro ao realizar o pagamento', error);
      await SwalService.error(
        'Erro no Pagamento',
        'Ocorreu um erro ao realizar o pagamento. Tente novamente.'
      );
    }
  }
  async imprimirRecibo(Factura: any) {
    const Recibo = Factura;
    const valor = this.cp.transform(
      this.PagamentoForm.get('ValorPago')?.value,
      'Kz ',
      'symbol',
      '1.2-2'
    );
    try {
      // Exibe opções após pagamento
      const optionsResult = await this.showPostPaymentOptions(
        Recibo,
        this.valorRecebido
      );

      this.abrirTipoRecibo(optionsResult, Recibo);
    } catch (error) {
      console.error('Erro ao realizar o pagamento', error);
      await this.showMessage(
        'Erro',
        'Ocorreu um erro ao realizar o pagamento. Tente novamente',
        'error'
      );
    }
  }
  async abrirTipoRecibo_(tipo: any, Recibo: any) {
    if (tipo === 'print') {
      // Swal.fire('Documento impresso com sucesso!', '', 'success');
      this.printOrOpenPdf(Recibo, 'Print');
      //  this.route.navigateByUrl("/Home/" + this.novoDado.id);
    } else if (tipo === 'pdf') {
      //Swal.fire('Documento aberto com sucesso', '', 'info');
      this.printOrOpenPdf(Recibo, 'Open');
    } else if (tipo === 'email') {
      const email = await this.getEmailForRecibo();
      const checkinId = this.getCheckinIdAtual();

      if (email && checkinId) {
        await this.reciboService
          .enviarReciboNotaViaEmail(checkinId, {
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

  async abrirTipoRecibo(tipo: 'print' | 'pdf' | 'email', _recibo: any) {
  const checkinId = this.getCheckinIdAtual();

  if (!checkinId) {
    await SwalService.error('Erro', 'Check-in inválido para gerar recibo.');
    return;
  }

  if (tipo === 'print') {
    this.reciboService.abrirRecibo(checkinId);
    return;
  }

  if (tipo === 'pdf') {
    this.reciboService.baixarRecibo(checkinId);
    return;
  }
  

  // email
  const email = await this.getEmailForRecibo();
  if (!email) return;

  await this.reciboService
    .enviarReciboNotaViaEmail(checkinId, {
      tipoDocumento: 'recibo',
      emailDestino: email,
      enviarParaEmpresa: false
    })
    .pipe(takeUntil(this.destroySubject))
    .toPromise();

  await SwalService.emailSent(email);
}

  private getCheckinIdAtual(): number | null {
  const idForm = Number(this.PagamentoForm.get('CheckinsId')?.value);
  if (Number.isFinite(idForm) && idForm > 0) return idForm;

  const idData = Number(this.novoDado?.checkins?.id);
  if (Number.isFinite(idData) && idData > 0) return idData;

  return null;
}
  // Método auxiliar para exibir opções após o pagamento
  private async showPostPaymentOptions(Recibo: string, valor: string) {
    const result = await SwalService.invoiceOptions({
      invoiceNumber: Recibo,
      totalPaid: valor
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
    return await SwalService.getEmail('Enviar Recibo por E-mail');
  }


  async pagamento(Factura: any) {
    console.log(this.MensalidadeForm.value);

    let Recibo = 'FR ' + this.aluno.Anolectivo + '/' + Factura;

    const result = await SwalService.confirmPayment({
      invoiceNumber: Recibo,
      totalAmount: this.cp.transform(
        this.MensalidadeForm.get('Valor')?.value,
        'Kz ',
        'symbol',
        '1.2-2'
      ) || '0,00 Kz'
    });

    if (result.isConfirmed) {
        console.log(this.MensalidadeForm.value);
        this.MensalidadeForm.get('Desconto')?.setValue(this.desconto);
        this.mensalidadeService
          .pagamento(this.MensalidadeForm.value)
          .pipe(takeUntil(this.destroySubject))
          .subscribe(
            async (response: any) => {
              //    this.saldo.IdAluno = this.aluno.IdAluno;
              this.calculaSaldo(Recibo);

              this.mensalidadeService.cartItemList.forEach(
                (mensalidade: any) => {
                  mensalidade.IdMovimentoCaixa = response.IdMovimentoCaixa;
                  this.mensalidadeService
                    .actualizar(mensalidade)
                    .pipe(takeUntil(this.destroySubject))
                    .subscribe((res: any) => {
                      this.mes = '';
                    });
                  this.MensalidadeForm.get('Desconto')?.setValue(0);
                  this.MensalidadeForm.get('SaldoADescontar')?.setValue(0);
                }
              );

              const optionsResult = await SwalService.invoiceOptions({
                invoiceNumber: 'FR ' + this.aluno.Anolectivo + '/' + Factura,
                totalPaid: this.cp.transform(
                  this.MensalidadeForm.get('Valor')?.value,
                  'Kz ',
                  'symbol'
                ) || '0 Kz'
              });

              /* Read more about isConfirmed, isDenied below */
              if (optionsResult.isConfirmed) {
                await SwalService.success('Documento Impresso', 'Documento impresso com sucesso!');
                this.printOrOpenPdf(Recibo, 'Print');
                this.loadMatricula();
              } else if (optionsResult.isDenied) {
                await SwalService.info('Download', 'Documento aberto com sucesso');
                this.printOrOpenPdf(Recibo, 'Open');
                this.loadMatricula();
              } else {
                const email = await SwalService.getEmail('Enviar Recibo por E-mail');

                const checkinId = this.getCheckinIdAtual();

                if (email && checkinId) {
                  this.reciboService
                    .enviarReciboNotaViaEmail(checkinId, {
                      tipoDocumento: 'recibo',
                      emailDestino: email,
                      enviarParaEmpresa: false
                    })
                    .pipe(takeUntil(this.destroySubject))
                    .subscribe(async (response: any) => {
                      console.log(response);
                      await SwalService.emailSent(email);
                    });
                }
                this.loadMatricula();
              }

              //    this.showContentView();
              this.mensalidadeService.removeAllCart();
              //this.loadMatricula();
            },
            async (error: any) => {
              console.log('Error create Matricula', error);
              await SwalService.error(
                'Erro',
                'Ocorreu um erro ao realizar o pagamento. Tente novamente'
              );
              this.activeModal.close('Save click');
            }
          );
    }
  }

  /*
  num(){

        var chars = "0123456789";
        var string_length = 7;
        var randomstring = '';
        for (var i=0; i<string_length; i++) {
            var rnum = Math.floor(Math.random() * chars.length);
            randomstring += chars.substring(rnum,rnum+1);
        }

        return randomstring;
      } */

  async confirmBox() {
    const result = await SwalService.confirmDelete('este arquivo');

    if (result.isConfirmed) {
      await SwalService.success(
        'Excluído!',
        'O arquivo foi excluído com sucesso.'
      );
    }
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

  /*   private getDismissReason(reason: any): string {
    if (reason === ModalDismissReasons.ESC) {
      return 'by pressing ESC';
    } else if (reason === ModalDismissReasons.BACKDROP_CLICK) {
      return 'by clicking on a backdrop';
    } else {
      return `with: ${reason}`;
    }
  } */

  carregaDados() {
    this.apartamentoService
      .loadById(this.ApartamentoId)
      .pipe(takeUntil(this.destroySubject))
      .subscribe((message: any) => {
        console.log(message);
        this.novoDado = message.data;
        this.pagamentos = message.data.checkins.pagamentos;
        this.isPago = message.data.checkins.situacaoDoPagamento;

        if (message.data.checkins.situacaoDoPagamento != 'Pendente') {
          this.totalPagamentos = this.pagamentos.reduce(
            (acc, pagamento) => acc + pagamento.valor,
            0
          );
          this.valorRecebido = this.totalPagamentos ?? 0;
        } else {
          this.valorRecebido = 0;
        }

        this.CheckinForm.patchValue({
          apartamentosId: message.data.id,
          clientesId: message.data.checkins.hospedes[0].clientesId,
          dataAbertura: message.data.checkins.dataEntrada,
          previsaoFechamento:
            message.data.checkins.hospedagem[0].previsaoFechamento,
          tipoHospedagensId:
            message.data.checkins.hospedagem[0].tipoHospedagensId,
          empresasId: message.data.checkins.hospedagem[0].empresasId,
          motivoViagensId: message.data.checkins.hospedagem[0].motivoViagensId,
          hospede: message.data.checkins.hospedes[0].clientes.nome,
          valorDiaria: this.cp.transform(message.data.checkins.hospedagem[0].valorDiaria, 'Kz ', 'symbol', '1.2-2'),
        });


      //  this.verificarEmpresaHospede(message.data.checkins.hospedes[0].id);

        this.PagamentoForm.patchValue({
          CheckinsId: message.data.checkins.id,
          OrigemId: message.data.checkins.id,
          HospedesId: message.data.checkins.hospedes[0].id,
          Valor: message.data.checkins.valorTotalFinal,
          ValorPago: this.cp.transform(message.data.checkins.valorTotalFinal, 'Kz ', 'symbol', '1.2-2')
          //this.cp.transform(numericValue, 'Kz ', 'symbol', '1.2-2')
        });

        this.checkout = {
          checkinsId: message.data.checkins.id,
          checkOutDate: new Date(),
          hospedesId: message.data.checkins.hospedes[0].id,
        };
        this.hospedagemUpdate.dataAbertura =
          this.novoDado.checkins.dataAbertura;

        this.hospedes = message.data.checkins.hospedes[0];

        console.log(this.hospedes);

        this.tipoHospedagemService
          .loadAll({})
          .pipe(takeUntil(this.destroySubject))
          .subscribe(
            (response: any) => {
              this.tipoHospedagens = response.data;
            },
            (error) => {
              console.log('Error on request', error);
            }
          );

        this.motivoViagemService
          .loadAll({})
          .pipe(takeUntil(this.destroySubject))
          .subscribe(
            (response: any) => {
              this.motivoViagens = response.data;
              console.log(response.data);
            },
            (error) => {
              console.log('Error on request', error);
            }
          );
        this.tiposPagamentosService
          .loadAll({})
          .pipe(takeUntil(this.destroySubject))
          .subscribe(
            (response: any) => {
              this.tiposPagamentos = response.data;
              console.log(response.data);
            },
            (error) => {
              console.log('Error on request', error);
            }
          );

        this.empresaService
          .loadAll({})
          .pipe(takeUntil(this.destroySubject))
          .subscribe(
            (response: any) => {
              this.empresas = response.data;
            },
            (error) => {
              console.log('Error on request', error);
            }
          );
 console.log("Buscar o codigo hospede" , message.data.checkins.hospedes[0].id);
  this.verificarEmpresaHospede(message.data.checkins.hospedes[0].id);
        /*  this.alunoservice.loadSaldoAluno(this.aluno.Aluno.IdAluno).pipe(takeUntil(this.destroySubject)).subscribe((res: any) =>{
        let _salldo = res?.Saldo == null ? 0 : res.Saldo ;
        this.MensalidadeForm.get('Saldo')?.setValue(_salldo);
        this. _valorMaxSaldo = _salldo;}); */

        // Executa atualização silenciosa da hospedagem após carregar todos os dados
        setTimeout(() => {
          this.atualizarHospedagemSilenciosamente();
        }, 500);
      });
  }

  ComparaSaldo(formControl: FormControl) {
    return formControl.value > this.MensalidadeForm.controls['Saldo'].value
      ? { saldoInvalido: true }
      : null;
    // .pipe(map(emailExiste => emailExiste ? { emailInvalido: true} : null));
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
          this.tipoRecibo = response.data[0].TipoRecibo;
        },
        (error: any) => {
          console.log('Error on request', error);
        }
      );
  }

  async AnularPagamento(dados: any, Tipo: number) {
    //  let Recibo = 'FR ' + this.aluno.Anolectivo + '/' + Factura;
    console.log(dados);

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

    const result = await SwalService.customConfirm({
      title: `${titulo} Factura`,
      html: `
        <div style="text-align: center; margin: 1rem 0;">
          <div style="background: #fff3cd; padding: 1rem; border-radius: 8px; margin-bottom: 1rem;">
            <div style="color: #856404; font-weight: 600; margin-bottom: 0.5rem;">
              Factura: ${Doc}
            </div>
            <div style="color: #856404; font-size: 1.1rem; font-weight: 600;">
              Total: ${this.cp.transform(dados.ValorApagar, 'Kz ', 'symbol', '1.2-2')}
            </div>
          </div>
          <p style="color: #6c757d;">
            Esta ação não pode ser desfeita. Confirma ${titulo.toLowerCase()} esta factura?
          </p>
        </div>
      `,
      icon: 'warning',
      showCancelButton: true,
      confirmButtonText: titulo,
      cancelButtonText: 'Cancelar'
    });

    if (result.isConfirmed) {
      /*         let idMensalidade = 0;

      idMensalidade = Tipo==0? dados.IdMensalidade : 0; */

      this.mensalidadeService
        .ApagarPagamento(dados.IdMensalidade, Doc, Tipo)
        .pipe(takeUntil(this.destroySubject))
        .subscribe(
          async (response: any) => {
            this.loadMatricula();
            this.filtrarMensalidade('161');
            await SwalService.success(
              'Sucesso',
              `Processo de ${titulo} realizado com sucesso`
            );
            this.activeModal.close('Save click');
          },
          async (error: any) => {
            console.log('Error create Matricula', error);
            await SwalService.error(
              'Erro',
              `Ocorreu um erro ao ${titulo} o pagamento. Tente novamente`
            );
            this.activeModal.close('Save click');
          }
        );
    }
  }

  private handleError<T>(operation = 'operation', result?: T) {
    return (error: any): Observable<T> => {
      // TODO: send the error to remote logging infrastructure
      console.error(error); // log to console instead
      // Let the app keep running by returning an empty result.
      return of(result as T);
    };
  }

  async addtocart(item: any) {
    this.mensalidadeService
      .checkdividaDoAnoAnterior(item.Matricula.IdAluno)
      .pipe(takeUntil(this.destroySubject))
      .subscribe((res: any) => {
        this.checkAnoAnteriordivida = res;
      });

    this.mensalidadeService
      .checkdividaDoMesAnterior(item.IdMensalidade)
      .pipe(takeUntil(this.destroySubject))
      .subscribe((res: any) => {
        this.checkMesAnteriordivida = res;
      });

    if (this.checkMesAnteriordivida) {
      await SwalService.warning(
        `Não é possível liquidar o mês de ${item.Mes.Mes}`,
        'Existem dívidas do ano passado em aberto. Por favor, quite as dívidas pendentes primeiro.'
      );
    } else {
      this.mes = '';
      this.cartItemList.push(item);
      this.cartItemList.forEach((m: any) => {
        this.mes += m.Mes.Mes + ',';
        this.MensalidadeForm.get('Descricao')?.setValue(
          'Renda(s) de : ' + this.mes.substring(0, this.mes.length - 1)
        );
      });
      this.mensalidadeService.addtoCart(item);
    }
  }

  ngOnDestroy() {
    // Unsubscribe from all observables
    this.destroySubject.next();
    this.destroySubject.complete();
  }

  /**
   * Inicializa o valor padrão do pagamento com o valor pendente
   */
  initializePaymentValue(): void {
    if (this.novoDado?.checkins?.valorTotalFinal && this.valorRecebido !== undefined) {
      const valorPendente = this.novoDado.checkins.valorTotalFinal - this.valorRecebido;

      if (valorPendente > 0) {
        this.PagamentoForm.patchValue({
          ValorPago: valorPendente.toFixed(2),
          CheckinsId: this.novoDado.checkins.id,
          HospedesId: this.novoDado.checkins.hospedes[0]?.id || '',
          Valor: valorPendente
        });
      }
    }
  }

  /**
   * Abre o modal de pagamento e inicializa os valores
   */
  openPaymentModal(): void {
    this.initializePaymentValue();

    // Reset valores de saldo
    this.usandoSaldoEmpresa = false;
    this.saldoEmpresaDisponivel = 0;
    this.valorSaldoEmpresaInput = 0;
    this.PagamentoForm.patchValue({
      UsarSaldoEmpresa: false
    });

    // Verificar se o hóspede pertence a uma empresa
    const hospedeId = this.novoDado?.checkins?.hospedes?.[0]?.id;
    if (hospedeId) {
      this.verificarEmpresaHospede(hospedeId);
    }

    // O modal será aberto pelo atributo data-toggle no HTML
  }

  /**
   * Obtém todos os erros do formulário
   */
  getFormErrors(): any {
    const errors: any = {};
    Object.keys(this.PagamentoForm.controls).forEach(key => {
      const control = this.PagamentoForm.get(key);
      if (control && !control.valid && control.touched) {
        errors[key] = control.errors;
      }
    });
    return errors;
  }

  /**
   * ✨ Atualiza a hospedagem silenciosamente ao inicializar
   *
   * Esta função é chamada automaticamente após carregar os dados iniciais
   * e executa uma atualização da hospedagem sem exibir mensagens de sucesso ou erro ao usuário.
   *
   * Características:
   * - Não exibe loadings, modais ou notificações
   * - Registra atividades apenas no console para debug
   * - Recarrega dados silenciosamente após atualização
   * - Valida se os dados necessários estão disponíveis antes de executar
   *
   * @returns void
   */
  private atualizarHospedagemSilenciosamente(): void {
    // Verifica se os dados necessários estão carregados
    if (!this.novoDado?.checkins?.hospedagem?.[0]?.id) {
      console.log('Dados da hospedagem ainda não carregados, pulando atualização silenciosa');
      return;
    }

    // Prepara os dados de atualização da hospedagem
    const hospedagemUpdateSilenciosa = {
      dataAbertura: this.CheckinForm.get('dataAbertura')?.value,
      previsaoFechamento: this.normalizaData(this.CheckinForm.get('previsaoFechamento')?.value),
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

    console.log('🔄 Atualizando hospedagem silenciosamente:', hospedagemUpdateSilenciosa);

    // Executa a atualização sem exibir mensagens ao usuário
    this.hospedagemService
      .update(hospedagemUpdateSilenciosa)
      .pipe(takeUntil(this.destroySubject))
      .subscribe({
        next: (response: any) => {
          console.log('✅ Hospedagem atualizada silenciosamente:', response);
          if (response.success) {
            this.hotelEvents.emit('STATUS_CHANGED', response);
            localStorage.setItem('hotel_apartment_update', JSON.stringify({ type: 'STATUS_CHANGED', timestamp: Date.now() }));
            setTimeout(() => localStorage.removeItem('hotel_apartment_update'), 1000);
            this.carregaDadosSilenciosamente();
          }
        },
        error: (error: any) => {
          console.error('❌ Erro na atualização silenciosa da hospedagem:', error);
          // Em caso de erro, registra no console mas não exibe mensagem ao usuário
        }
      });
  }

  /**
   * Carrega dados silenciosamente sem exibir loading ou mensagens
   * Versão otimizada do carregaDados() para atualizações silenciosas
   */
  private carregaDadosSilenciosamente(): void {
    this.apartamentoService
      .loadById(this.ApartamentoId)
      .pipe(takeUntil(this.destroySubject))
      .subscribe({
        next: (message: any) => {
          console.log('🔄 Dados recarregados silenciosamente');
          // Atualiza apenas os dados essenciais sem recarregar toda a interface
          this.novoDado = message.data;
          this.pagamentos = message.data.checkins.pagamentos;
          this.isPago = message.data.checkins.situacaoDoPagamento;

          // Atualiza valores calculados
          if (message.data.checkins.situacaoDoPagamento !== 'Pendente') {
            this.totalPagamentos = this.pagamentos.reduce(
              (acc, pagamento) => acc + pagamento.valor,
              0
            );
            this.valorRecebido = this.totalPagamentos ?? 0;
          } else {
            this.valorRecebido = 0;
          }
        },
        error: (error) => {
          console.error('❌ Erro ao recarregar dados silenciosamente:', error);
        }
      });
  }
}
