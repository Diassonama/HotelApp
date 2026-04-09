import { DecimalPipe } from '@angular/common';
import { Component, Injector, OnInit, OnDestroy } from '@angular/core';
import { FormControl } from '@angular/forms';
import { ModalDismissReasons, NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { debounceTime, takeUntil } from 'rxjs/operators';
import { Subject } from 'rxjs';
import { MatTableDataSource } from '@angular/material/table';
import { MatDialog } from '@angular/material/dialog';
import { ToastrService } from 'ngx-toastr';
import Swal, { SweetAlertIcon } from 'sweetalert2';
import { Turma, PaginationFilter, } from '../../../core/models/index';
import {TurmaService, ReportServerService,EmpresaService, FacturaEmpresaService, PagamentosService} from '../../../core/services/index';
import { WhatsAppService, WhatsAppContact } from '../../../core/services/whatsapp.service';
import { BasePage } from '../../../shared/base-page';
import { Publico } from '../../../shared/publico';
import { FacturaEmpresaFormComponent } from '../factura-empresa-form/factura-empresa-form.component';
import { ActivatedRoute, Router } from '@angular/router';


@Component({
  selector: 'app-factura-empresa-detalhe-list',
  templateUrl: './factura-empresa-detalhe-list.component.html',
  styleUrls: ['./factura-empresa-detalhe-list.component.scss']
})
export class FacturaEmpresaDetalheListComponent extends BasePage implements OnInit, OnDestroy {

  // Material Design Table properties
  public dataSource = new MatTableDataSource<any>([]);
  public displayedColumns: string[] = [
    'chk', 'hospede', 'quarto', 'dataEntrada', 'dataSaida',
    'dias',  'total', 'factura', 'situacao', 'acoes'
  ];

  // Add Math property for template calculations
  Math = Math;

  private destroySubject: Subject<void> = new Subject<void>();
  public termoBuscaChanged: Subject<string> = new Subject<string>();

  //#region  "Dados e configurações"
  valorParaFilho: string = 'Mensagem do componente pai';
  public lista: any[] = [];
  public page = 1;
  public pageSize = 5;
  public collectionSize = 0;
  public filter = new FormControl('');
  closeResult;

  EmpresaId;
  empresaDados: any = null;
  email: string = '';

  public paginationFilter: PaginationFilter = {
    'paginationFilter.PageNumber': 1,
    'paginationFilter.PageSize': 5,
    'paginationFilter.SortBy': '',
    'paginationFilter.FieldFilter': '',
    'paginationFilter.SearchTerm': '',
    'paginationFilter.SortDirection': 'asc',

  };
//#endregion

  constructor(
    injector: Injector,
    private modalService: NgbModal,
    public pipe: DecimalPipe,
    private publico: Publico,
    private reportService: ReportServerService,

    private facturaEmpresaService: FacturaEmpresaService,
    private pagamentoService: PagamentosService,
    private router: Router,
    private empresaService: EmpresaService,
    private route: ActivatedRoute,
    private whatsAppService: WhatsAppService,
    private dialog: MatDialog,
    private toastr: ToastrService
  ) {
    super(injector);
    this.EmpresaId = this.route.snapshot.paramMap.get('id');
  }
  activeModal: any;
  ngOnInit(): void {
    this.verificarLicenca();
    this.configurarFiltro();
    this.carregarDadosEmpresa();
    this.carregarDados();
  }

  ngOnDestroy(): void {
    this.destroySubject.next();
    this.destroySubject.complete();
  }

  private verificarLicenca(): void {
    this.publico.verificaLincenca();
  }

  private carregarDadosEmpresa(): void {
    if (this.EmpresaId) {
      this.empresaService.loadById(this.EmpresaId)
        .pipe(takeUntil(this.destroySubject))
        .subscribe(
          (response: any) => {
            this.empresaDados = response.data;
            // 🎯 Associar o email da empresa carregado
            this.email = response.data.email || response.data.emailEmpresa || '';

            console.log('📧 Dados da empresa carregados:', this.empresaDados);
            console.log('📧 Email associado:', this.email);
          },
          (error) => {
            console.error('Erro ao carregar dados da empresa:', error);
            this.empresaDados = { razaoSocial: 'Empresa não encontrada' };
            this.email = ''; // Limpar email em caso de erro
          }
        );
    }
  }
enviarDadosPagamento(dados:any){
/*   this.pagamentoService.set(dados).subscribe(res=>{
    console.log(res);
  }) */


  this.pagamentoService.setDadosPagamento(dados);
    this.router.navigate(['/FacturaEmpresa/Factura'])
}

  private carregarDados(): void {
    // this.showLoadingView();
    this.paginationFilter['paginationFilter.PageSize'] = this.pageSize;
    this.paginationFilter['paginationFilter.EmpresaId'] = this.EmpresaId;

    this.facturaEmpresaService.detalhesDeDividasEmpresa(this.paginationFilter)
      .pipe(takeUntil(this.destroySubject))
      .subscribe(
        (response: any) => {
          this.lista = response.data;
          this.dataSource.data = response.data; // Update MatTableDataSource
          console.log(response.data);
          this.empresaDados = response.data[0].razaoSocialEmpresa || 'Empresa não encontrada';
          this.collectionSize = response.totalCount;
          this.paginationFilter['paginationFilter.PageNumber'] = response.currentPage;
          // this.showContentView();
        },
        (error) => {
          console.error('Erro ao carregar os dados:', error);
          //this.showErrorView();
        }
      );
  }

  async enviarFacturaViaEmail(factura: any) {
    try {
      // Verificar se há dados da factura
      if (!factura) {
        this.toastr.error('Dados da factura inválidos.', 'Erro');
        return;
      }

      // 🎯 Obter email para envio (com o email da empresa pré-preenchido)
      const email = await this.getEmailForRecibo();

      if (email) {
        // Mostrar loading
        this.toastr.info('Enviando factura por e-mail...', 'Aguarde');

        try {
          await this.reportService
            .enviarFacturaViaEmail(factura, email)
            .pipe(takeUntil(this.destroySubject))
            .toPromise();

          // Sucesso
          Swal.fire({
            icon: 'success',
            title: 'E-mail Enviado!',
            text: `Factura enviada com sucesso para: ${email}`,
            confirmButtonColor: '#007bff'
          });

        } catch (error) {
          console.error('Erro ao enviar email:', error);
          Swal.fire({
            icon: 'error',
            title: 'Erro no Envio',
            text: 'Não foi possível enviar o e-mail. Tente novamente.',
            confirmButtonColor: '#dc3545'
          });
        }
      } else {
        this.toastr.warning('Envio cancelado pelo usuário.', 'Cancelado');
      }

    } catch (error) {
      console.error('Erro geral:', error);
      this.toastr.error('Erro inesperado ao processar envio.', 'Erro');
    }
  }

        private async getEmailForRecibo(): Promise<string | null> {
            // Fechar qualquer modal aberto antes de abrir o SweetAlert
            const modal = document.getElementById('exampleModalCenter');
            if (modal) {
              modal.classList.remove('show');
              modal.style.display = 'none';
              document.body.classList.remove('modal-open');
              const backdrop = document.querySelector('.modal-backdrop');
              if (backdrop) {
                backdrop.remove();
              }
            }

            // Usar o email da empresa como valor padrão
            const emailEmpresa = this.email || this.empresaDados?.email || '';

            const { value: email } = await Swal.fire({
              title: 'Confirmar E-mail para Envio',
              input: 'email',
              inputLabel: 'Digite o e-mail para envio da factura',
              inputPlaceholder: 'exemplo@dominio.com',
              inputValue: emailEmpresa, // 🎯 Pré-preenche com o email da empresa
              inputAttributes: {
                autocomplete: 'email'
              },
              showCancelButton: true,
              confirmButtonText: 'Enviar',
              cancelButtonText: 'Cancelar',
              confirmButtonColor: '#007bff',
              cancelButtonColor: '#6c757d',
              inputValidator: (value) => {
                if (!value) {
                  return 'Por favor, informe um e-mail válido!';
                }
                // Validação básica de email
                const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
                if (!emailRegex.test(value)) {
                  return 'Por favor, informe um e-mail válido!';
                }
                return null;
              },
              preConfirm: (email) => {
                return email;
              }
            });

            return email || emailEmpresa; // Retorna o email digitado ou o da empresa como fallback
          }

  // 📧 Método para validar formato de email
  private isValidEmail(email: string): boolean {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  }

  // 📧 Método para obter email padrão da empresa
  private getEmailEmpresaPadrao(): string {
    return this.email || this.empresaDados?.email || this.empresaDados?.emailContato || '';
  }



    // Mostrar loading

  private configurarFiltro(): void {

    this.termoBuscaChanged
      .pipe(
        debounceTime(500),
        takeUntil(this.destroySubject)
      )
      .subscribe(termo => {
        this.paginationFilter['paginationFilter.FieldFilter'] = termo;
        this.paginationFilter['paginationFilter.PageNumber'] = 1;
        this.page = 1;
        this.carregarDados();
      });
  }
   applyFilter2(filterValue: string) {

    if (this.termoBuscaChanged.observers.length === 0) {
      this.termoBuscaChanged
        .pipe(debounceTime(1000))
        .subscribe((filtrarPor) => {
           this.paginationFilter['paginationFilter.FieldFilter'] = filtrarPor;
        this.paginationFilter['paginationFilter.PageNumber'] = 1;
        this.page = 1;
          this.carregarDados();
        });
    }
    this.termoBuscaChanged.next(filterValue);
 }
  public aplicarFiltro(termo: string): void {
    this.termoBuscaChanged.next(termo);
  }

  public alterarPagina(novaPagina: number): void {
    this.page = novaPagina;
    this.paginationFilter['paginationFilter.PageNumber'] = novaPagina;
    this.carregarDados();
  }

  // Gera o PDF
  public facturaEmpresa(idCheckins: number): void {

    this.reportService.facturaEmpresa(idCheckins).subscribe(
      (response: any) => {
        const blob = new Blob([response], { type: 'application/pdf' });
        const url = window.URL.createObjectURL(blob);
        window.open(url);
      },
      (error) => {
        console.error('Erro ao gerar o relatório:', error);
        // this.showMessage('Erro', 'Ocorreu um erro ao gerar o relatório, Tente novamente', 'error').then(() => this.activeModal.close('Save click'));
      }
    );
  }

  //#region  "Modal"
  public abrirFormulario(item: any = null, somenteLeitura: boolean = false): void {
    const modalRef = this.modalService.open(FacturaEmpresaFormComponent, {
      centered: true,
      backdrop: 'static',
      keyboard: false,
      size: 'xl'
    });

    modalRef.componentInstance.item = item;
    modalRef.componentInstance.isReadOnly = somenteLeitura;

    modalRef.result.then(
      (result) => {
        this.closeResult = `Modal fechado com: ${result}`;
        this.carregarDados();
      },
      (reason) => {
        this.closeResult = `Modal fechado: ${this.obterRazaoFechamento(reason)}`;
        this.carregarDados();
      }
    );
  }

  private obterRazaoFechamento(reason: any): string {
    switch (reason) {
      case ModalDismissReasons.ESC:
        return 'Tecla ESC pressionada';
      case ModalDismissReasons.BACKDROP_CLICK:
        return 'Clique fora do modal';
      default:
        return `Razão desconhecida: ${reason}`;
    }
  }

  // Helper methods for template
  getStatusClass(status: string): string {
    switch (status?.toLowerCase()) {
      case 'paga':
        return 'status-paid';
      case 'pendente':
        return 'status-pending';
      case 'em atraso':
        return 'status-overdue';
      default:
        return 'status-pending';
    }
  }

  getStatusIcon(status: string): string {
    switch (status?.toLowerCase()) {
      case 'paga':
        return 'check_circle';
      case 'pendente':
        return 'schedule';
      case 'em atraso':
        return 'error';
      default:
        return 'schedule';
    }
  }

  // WhatsApp Integration
  enviarFacturaWhatsApp(factura: any) {
    console.log('Enviar factura via WhatsApp:', factura);
    // Criar configuração do modal para input do número de telefone
    const modalRef = this.modalService.open(NgbModal, {
      backdrop: 'static',
      size: 'md',
      windowClass: 'whatsapp-modal'
    });

    // Configurar modal content inline (você pode criar um componente separado se preferir)
    modalRef.componentInstance.title = 'Enviar Factura via WhatsApp';
    modalRef.componentInstance.content = `
      <div class="form-group">
        <label for="whatsappNumber">Número de WhatsApp:</label>
        <input type="tel" id="whatsappNumber" class="form-control"
               placeholder="+244 9XX XXX XXX"
               pattern="\\+244[0-9]{9}"
               title="Formato: +244 seguido de 9 dígitos">
        <small class="form-text text-muted">
          Formato: +244 seguido do número (ex: +244 923456789)
        </small>
      </div>
      <div class="form-group mt-3">
        <label for="whatsappMessage">Mensagem (opcional):</label>
        <textarea id="whatsappMessage" class="form-control" rows="3"
                  placeholder="Olá! Segue em anexo a factura solicitada.">Olá! Segue em anexo a factura n° ${factura.numeroFactura} no valor de ${factura.valor} ${factura.moeda}.</textarea>
      </div>
    `;

    modalRef.result.then((result) => {
      if (result === 'send') {
        const phoneInput = document.getElementById('whatsappNumber') as HTMLInputElement;
        const messageInput = document.getElementById('whatsappMessage') as HTMLTextAreaElement;

        if (phoneInput?.value) {
          const phoneNumber = this.formatPhoneNumber(phoneInput.value);
          const message = messageInput?.value || `Factura n° ${factura.numeroFactura} - ${factura.valor} ${factura.moeda}`;

          if (this.isValidAngolanPhone(phoneNumber)) {
            this.processarEnvioWhatsApp(factura, phoneNumber, message);
          } else {
            this.toastr.error('Número de telefone inválido. Use o formato: +244 9XXXXXXXX', 'Erro');
          }
        } else {
          this.toastr.error('Por favor, insira um número de WhatsApp válido', 'Erro');
        }
      }
    }).catch(() => {
      // Modal foi fechado sem confirmação
    });

    // Configurar botões do modal
    modalRef.componentInstance.confirmText = 'Enviar';
    modalRef.componentInstance.cancelText = 'Cancelar';
  }

  private formatPhoneNumber(phone: string): string {
    // Remove todos os caracteres que não são dígitos ou +
    let cleaned = phone.replace(/[^\d+]/g, '');

    // Se não começar com +244, adiciona
    if (!cleaned.startsWith('+244')) {
      if (cleaned.startsWith('244')) {
        cleaned = '+' + cleaned;
      } else if (cleaned.startsWith('9')) {
        cleaned = '+244' + cleaned;
      } else {
        cleaned = '+244' + cleaned;
      }
    }

    return cleaned;
  }

  private isValidAngolanPhone(phone: string): boolean {
    // Formato válido: +244 seguido de 9 dígitos começando com 9
    const angolanPhoneRegex = /^\+244[9][0-9]{8}$/;
    return angolanPhoneRegex.test(phone);
  }

  private async processarEnvioWhatsApp(factura: any, phoneNumber: string, message: string) {
    try {
      // Mostrar loading
      this.toastr.info('Preparando envio via WhatsApp...', 'Aguarde');

      // Criar o objeto de contato
      const contact: WhatsAppContact = {
        name: factura.cliente || 'Cliente',
        phone: phoneNumber
      };

      // Enviar via WhatsApp usando o service
      this.whatsAppService.sendInvoiceViaWhatsApp(factura.id.toString(), contact)
        .subscribe({
          next: (response) => {
            this.toastr.success(
              `Factura enviada com sucesso para ${phoneNumber}`,
              'WhatsApp',
              { timeOut: 5000 }
            );

            // Opcional: registrar o envio no backend
            this.registrarEnvioWhatsApp(factura.id, phoneNumber);
          },
          error: (error) => {
            console.error('Erro ao enviar via WhatsApp:', error);
            this.toastr.error(
              'Erro ao enviar factura via WhatsApp. Tente novamente.',
              'Erro'
            );
          }
        });

    } catch (error) {
      console.error('Erro no envio WhatsApp:', error);
      this.toastr.error(
        'Erro inesperado ao enviar via WhatsApp',
        'Erro'
      );
    }
  }

  private registrarEnvioWhatsApp(facturaId: number, phoneNumber: string) {
    // Opcional: registrar o envio no backend para auditoria
    const logData = {
      facturaId: facturaId,
      phoneNumber: phoneNumber,
      timestamp: new Date(),
      channel: 'whatsapp'
    };

    // Aqui você pode fazer uma chamada para o backend para registrar o envio
    console.log('Envio WhatsApp registrado:', logData);
  }

  //#endregion
}
