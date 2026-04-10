import { Component, Injector, OnInit, ChangeDetectorRef, inject } from '@angular/core';
import { map, takeUntil } from 'rxjs/operators';
import { ActivatedRoute, Router } from '@angular/router';
import { Subject } from 'rxjs';
import { NgbActiveModal, NgbModal } from '@ng-bootstrap/ng-bootstrap';
import Swal, { SweetAlertIcon } from 'sweetalert2';

// Componentes específicos
import { CheckinFormComponent } from '../../Checkin/checkin-form/checkin-form.component';
import { TransferirHospedeComponent } from '../../transferir-hospede/transferir-hospede.component';
import { ContasClienteComponent } from '../../contas-cliente/contas-cliente.component';

// Services (usando caminhos absolutos)
import { MatriculaService } from 'app/core/services/matricula.service';
import { ReportServerService } from 'app/core/services/report-server.service';
import { TurmaService } from 'app/core/services/turma.service';
import { DataService } from 'app/core/services/data.service';
import { CheckinService } from 'app/core/services/checkin.service';
import { CaixaService } from 'app/core/services/caixa.service';
import { BasePage } from 'app/shared/base-page';
import { SignalRService } from 'app/core/services/signalr.service';
import { HotelEventsService } from 'app/core/services/hotel-events.service';
import { AlunoFormComponent } from '@component/aluno-form/aluno-form.component';
import { Publico } from 'app/shared/publico';
import { ReciboService } from '@core/services/recibo.service';

@Component({
  selector: 'app-apartamento-rack',
  templateUrl: './apartamento-rack.component.html',
  styleUrls: ['./apartamento-rack.component.scss']
})
export class ApartamentoRackComponent extends BasePage implements OnInit {

  constructor(
    injector: Injector,
    private matriculaservice: MatriculaService,
    private currentRoute: ActivatedRoute,
    private checkinService: CheckinService,
    private reportService: ReportServerService,
    public activeModal: NgbActiveModal,
    private apartamentoService: TurmaService,
    private cdr: ChangeDetectorRef,
    private publico: Publico,
    private caixaService: CaixaService,
    private dataService: DataService,
    private modalService: NgbModal,
    private route: Router,
    private reciboService: ReciboService,
    private signalRService: SignalRService,
    private hotelEvents: HotelEventsService
  ) {
    super(injector);
  }
 //private readonly reciboService = inject(ReciboService);
  private destroySubject: Subject<void> = new Subject();
  private storageListener = (event: StorageEvent) => {
    if (event.key === 'hotel_apartment_update' && event.newValue) {
      try {
        const data = JSON.parse(event.newValue);
        if (['TRANSFERENCIA', 'CHECKIN', 'CHECKOUT', 'STATUS_CHANGED'].includes(data.type)) {
          console.log('[Rack] localStorage cross-tab event:', data.type);
          this.loadamatriculas();
          this.cdr.detectChanges();
        }
      } catch (e) {}
    }
  };
  matriculas: any[] = [];
  todosApartamentos: any[] = [];
  filtroAtivo: string = 'todos';
  localmatriculas: any[] = [];
  idEdificio: any;
  aluno: any[] = [];
  Turmas: any[] = [];
  closeResult = '';
  Hospedes: any;
  apartamentoStatus: any;
  totalQuantos: any;

  checkout: any = {
    checkinsId: 0,
    checkOutDate: new Date(),
    hospedesId: 0,
  };
  CaixaId: any;

  // Tooltip properties
  tooltipVisible = false;
  tooltipX = 0;
  tooltipY = 0;
  tooltipData: any = {
    hospede: '',
    dataAbertura: '',
    previsaoFechamento: '',
    quarto: '',
    tipo: '',
    situacao: '',
    pagamento: '',
    valorDiaria: '',
    empresa: '',
    checkinId: null,
    dias: ''
  };

  // Popup properties
  popupTitle: string = '';
  popupMessage: string = '';
  isPopupVisible: boolean = false;
  popupX: number = 0;
  popupY: number = 0;

  ngOnInit(): void {
    this.loadamatriculas();
    this.tooltipVisible = false;
    this.tooltipX = 0;
    this.tooltipY = 0;
    this.publico.verificaLincenca();
    this.subscribeToSignalR();
  }

  private subscribeToSignalR(): void {
    // SignalR — eventos vindos do servidor (backend com SignalR configurado)
    this.signalRService.apartamentoNotifications
      .pipe(takeUntil(this.destroySubject))
      .subscribe((notification) => {
        if (['CHECKIN', 'CHECKOUT', 'MANUTENCAO', 'LIMPEZA', 'TRANSFERENCIA'].includes(notification.tipo)) {
          console.log('[Rack] SignalR recebido, tipo:', notification.tipo, '— recarregando...');
          this.loadamatriculas();
          this.cdr.detectChanges();
        }
      });

    // HotelEvents — eventos locais (checkin/checkout feitos no próprio browser)
    this.hotelEvents.events$
      .pipe(takeUntil(this.destroySubject))
      .subscribe((event) => {
        if (event.type === 'CHECKIN' || event.type === 'CHECKOUT' || event.type === 'TRANSFERENCIA' || event.type === 'STATUS_CHANGED') {
          console.log('[Rack] HotelEvent recebido, tipo:', event.type, '— recarregando...');
          this.loadamatriculas();
          this.cdr.detectChanges();
        }
      });

    // Cross-tab — eventos de outras abas/janelas via localStorage
    window.addEventListener('storage', this.storageListener);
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

  ngOnDestroy(): void {
    this.destroySubject.next();
    this.destroySubject.complete();
    window.removeEventListener('storage', this.storageListener);
  }

  getIconClass(situacaoDoPagamento: string | undefined): string {
    if (situacaoDoPagamento === 'Pago') {
      return 'fa-thumbs-up paid';
    }
    if (situacaoDoPagamento === 'Pendente' || situacaoDoPagamento === 'Parcial') {
      return 'fa-thumbs-down';
    }
    return '';
  }

  loadamatriculas() {
    this.filtroAtivo = 'todos';
    this.apartamentoService.loadAll({}).pipe(takeUntil(this.destroySubject)).subscribe((response: any) => {
      this.localmatriculas = response[0];
      this.todosApartamentos = response;
      this.aplicarFiltro();
      this.Hospedes = response[0]?.checkins?.hospedes;
      this.ngEstadoDoBotao();
    }, error => {
      console.log('Error a efetuar requisicao', error);
    });

    this.apartamentoService.apartamentoStatus({}).pipe(takeUntil(this.destroySubject)).subscribe((response: any) => {
      this.apartamentoStatus = response.data.quantidadesPorStatus;
      this.totalQuantos = response.data.total;
    }, error => {
      console.log('Error a efetuar requisicao', error);
    });
  }
  private closeModal(): void {
    this.activeModal.close('Save click');
  }
  ngEstadoDoBotao() {
    // Implementar lógica do estado do botão
  }

  // Métodos para o template
  getCorPorStatus(situacao: string): string {
    return this.getCorSituacao(situacao);
  }

  getStatusIcon(situacao: string): string {
    return this.getSituacaoIcon(situacao);
  }

  filtroSituacao(situacao: string): void {
    this.filtroAtivo = situacao;
    this.aplicarFiltro();
  }

  private aplicarFiltro(): void {
    if (!this.filtroAtivo || this.filtroAtivo === 'todos') {
      this.matriculas = this.todosApartamentos;
      return;
    }
    this.matriculas = this.todosApartamentos.filter(ap => {
      const s = (ap.situacao || '').toLowerCase().trim();
      const f = this.filtroAtivo.toLowerCase().trim();
      return s === f;
    });
  }

  // Tooltip no hover dos cards
  onCardMouseEnter(event: MouseEvent, D: any): void {
    const hospedagem = D.checkins?.hospedagem?.[0];
    const hospede = D.checkins?.hospedes?.[0]?.clientes;

    this.tooltipData = {
      quarto: D.codigo || '',
      tipo: D.tipoApartamentos?.descricao || '',
      situacao: D.situacao || '',
      hospede: D.situacao !== 'Livre' ? (hospede?.nome || 'N/A') : '',
      dataAbertura: hospedagem?.dataAbertura ? new Date(hospedagem.dataAbertura).toLocaleDateString('pt-BR') : '',
      previsaoFechamento: hospedagem?.previsaoFechamento ? new Date(hospedagem.previsaoFechamento).toLocaleDateString('pt-BR') : '',
      pagamento: D.checkins?.situacaoDoPagamento || '',
      valorDiaria: hospedagem?.valorDiaria != null ? hospedagem.valorDiaria : '',
      empresa: hospedagem?.empresas?.razaoSocial || '',
      checkinId: D.checkins?.id || null,
      dias: this.calcularDiasEstadia(hospedagem)
    };

    this.tooltipX = event.clientX + 16;
    this.tooltipY = event.clientY + 16;
    this.tooltipVisible = true;
  }

  onCardMouseMove(event: MouseEvent): void {
    if (!this.tooltipVisible) return;
    this.tooltipX = event.clientX + 16;
    this.tooltipY = event.clientY + 16;
  }

  onCardMouseLeave(): void {
    this.tooltipVisible = false;
  }

  private calcularDiasEstadia(hospedagem: any): string {
    if (!hospedagem?.dataAbertura || !hospedagem?.previsaoFechamento) return '';
    const entrada = new Date(hospedagem.dataAbertura);
    const saida = new Date(hospedagem.previsaoFechamento);
    const diff = Math.ceil((saida.getTime() - entrada.getTime()) / (1000 * 60 * 60 * 24));
    return diff > 0 ? `${diff} dia(s)` : '';
  }

  onRightClick(event: MouseEvent): void {
    event.preventDefault();
    console.log('Right click detectado');
  }

extrato(matricula: any){
  this.reportService.extrato(matricula).pipe(takeUntil(this.destroySubject)).subscribe((response: Blob | MediaSource) => {
    const fileURL = URL.createObjectURL(response);
      const link = document.createElement('a');
      link.href = fileURL;
      link.download = 'Extrato.pdf';
      link.click();
      window.URL.revokeObjectURL(link.href);

  }, (error: any) => {
    console.log('Error create employee', error);
    this.showMessage('Erro', 'Ocorreu um erro ao gerar o relatório, Tente novamente', 'error').then(() => this.activeModal.close('Save click'));
  });

}

  enviar(Dados: any) {
   // this.dataService.enviarDados(Dados);
   // this.route.navigateByUrl("/home");
   this.route.navigateByUrl("/home/" + Dados);
  }

 onEditEmployee(employee: any){
    const modalref = this.modalService.open(AlunoFormComponent, { ariaLabelledBy: 'modal-basic-title', size: 'lg' });
    modalref.componentInstance.aluno = employee;
    modalref.componentInstance.isReadOnly = true;
    modalref.componentInstance.titulo = "Alterar Inquilino";
    modalref.result.then((result) => {
      this.closeResult = `Closed with: ${result}`;
      console.log('Modal close result', this.closeResult);
     // this.loadalunos();
    }, (reason) => {
      this.closeResult = `Dismissed ${this.getDismissReason(reason)}`;
      console.log('Modal close result', this.closeResult);
    //  this.loadalunos();
    });
  }

onCheckOut(checkoutData: any) {
  console.log('Iniciando processo de checkout com dados:', checkoutData);
    this.checkout = {
          checkinsId:checkoutData?.id,
          checkOutDate: new Date(),
          hospedesId: checkoutData.hospedes[0]?.id,
        };

        console.log(this.checkout);

    this.showLoadingView();

    this.checkinService
      .checkout(this.checkout)
      .pipe(takeUntil(this.destroySubject))
      .subscribe({
        next: (response: any) => {
          const messageType = response.success ? 'success' : 'warning';
          const title = response.success ? 'Sucesso' : 'Atenção!';
          if (response.success) {
            this.hotelEvents.emit('CHECKOUT', response);
            localStorage.setItem('hotel_apartment_update', JSON.stringify({ type: 'CHECKOUT', timestamp: Date.now() }));
            setTimeout(() => localStorage.removeItem('hotel_apartment_update'), 1000);
          }
          this.handleResponse(title, response.message, messageType);
          this.loadamatriculas();

        },
        error: (err) => {
          console.log('Erro no Checkout:', err);
          console.error('Erro capturado no componente:', err);

        },
      });
  }
    private handleResponse(title: string, message: string, type: SweetAlertIcon): void {
    this.showMessage(title, message, type).then(() => {
      this.closeModal();
    });
  }
  goToRack() {
    this.route.navigateByUrl('/Rack'); // Navigates to the Rack route
  }

  // Modal de transferir hóspede
  openTransferirHospede(hospede: any) {
    const modalRef = this.modalService.open(TransferirHospedeComponent, {
      size: 'lg',
      backdrop: 'static'
    });

    modalRef.componentInstance.hospede = {
      id: hospede.id,
      nome: hospede.checkins?.hospedes[0]?.clientes?.nome,
      apartamentoAtual: hospede.apartamentoId,
      numeroQuartoAtual: hospede.codigo,
      checkinData: hospede.checkins?.dataEntrada,
      checkoutData: hospede.checkins?.hospedagem[0]?.previsaoFechamento,
      statusReserva: hospede.situacao,
      checkinsId: hospede.checkins?.id,
      hospedagemId: hospede.checkins?.hospedagem[0]?.id,
      checkinId: hospede.checkins?.id,
      checkin: hospede.checkins,
    };

    // Escuta evento de atualização dos quartos após transferência
    modalRef.componentInstance.quartosAtualizados.subscribe(() => {
      console.log('🔄 Atualizando rack de apartamentos após transferência');
      this.loadamatriculas();
    });

    // Escuta evento de transferência realizada
    modalRef.componentInstance.transferenciaRealizada.subscribe((evento: any) => {
      console.log('✅ Transferência realizada:', evento);
    });
  }

  // Outros métodos necessários do componente original...
  ngOnCheckin(dados: any) {
    const modalref = this.modalService.open(CheckinFormComponent, { ariaLabelledBy: 'modal-basic-title' });
    modalref.componentInstance.dados = dados;
    modalref.componentInstance.isReadOnly = false;
    modalref.result.then((result) => {
      this.closeResult = `Closed with: ${result}`;
      this.loadamatriculas();
    }, (reason) => {
      this.closeResult = `Dismissed ${this.getDismissReason(reason)}`;
    });
  }

  private getDismissReason(reason: any): string {
    // Implementar lógica para dismissal reason
    return reason.toString();
  }

  // Métodos auxiliares para cores e estilos
  getCorSituacao(situacao: string): string {
    switch (situacao?.toLowerCase()) {
      case 'ocupado':
        return '#dc2626';
      case 'livre':
        return '#16a34a';
      case 'reservado':
        return '#f59e0b';
      case 'limpeza':
        return '#2563eb';
      case 'manutencao':
        return '#7c3aed';
      case 'amanha':
        return '#3b82f6';
      case 'hoje':
        return '#ca8a04';
      default:
        return '#6b7280';
    }
  }

  getSituacaoIcon(situacao: string): string {
    switch (situacao?.toLowerCase()) {
      case 'ocupado':
        return 'person';           // Material Design icon
      case 'livre':
        return 'check_circle';     // Material Design icon
      case 'reservado':
        return 'event';            // Material Design icon
      case 'limpeza':
        return 'cleaning_services'; // Material Design icon
      case 'manutencao':
        return 'build';            // Material Design icon
      case 'amanha':
        return 'schedule';         // Material Design icon
      case 'hoje':
        return 'today';            // Material Design icon
      default:
        return 'info';             // Material Design icon
    }
  }

  /**
   * 🚪 Fecha o popup
   */
  closePopup(): void {
    this.isPopupVisible = false;
    this.popupTitle = '';
    this.popupMessage = '';
    console.log('Fechando popup...');
  }

  /**
   * 💰 Abre o modal de contas do cliente
   * @param clienteId - ID do cliente
   * @param checkinId - ID do checkin (opcional)
   */
  abrirContasCliente(clienteId: number, checkinId?: number): void {
    const modalRef = this.modalService.open(ContasClienteComponent, {
      size: 'xl',
      backdrop: 'static',
      keyboard: false
    });

    modalRef.componentInstance.clienteId = clienteId;
    modalRef.componentInstance.checkinId = checkinId;
    modalRef.componentInstance.mostrarSaldoDesconto = !!checkinId;

    // Escutar quando saldo for aplicado como desconto
    modalRef.componentInstance.saldoAplicado.subscribe((valorDesconto: number) => {
      if (checkinId) {
        this.aplicarDescontoSaldo(checkinId, valorDesconto);
      }
      modalRef.close();
    });

    modalRef.result.then((result) => {
      if (result) {
        console.log('Modal de contas fechado:', result);
        // Recarregar dados se necessário
        this.loadamatriculas();
      }
    }).catch((error) => {
      console.log('Modal cancelado');
    });
  }

  /**
   * 💳 Aplica desconto do saldo no checkout
   * @param checkinId - ID do checkin
   * @param valorDesconto - Valor do desconto a ser aplicado
   */
  private aplicarDescontoSaldo(checkinId: number, valorDesconto: number): void {
    if (!checkinId || valorDesconto <= 0) {
      return;
    }

    Swal.fire({
      title: 'Confirmar Desconto',
      text: `Deseja aplicar o desconto de ${this.formatCurrency(valorDesconto)} no checkout?`,
      icon: 'question',
      showCancelButton: true,
      confirmButtonText: 'Sim, aplicar',
      cancelButtonText: 'Cancelar',
      confirmButtonColor: '#28a745',
      cancelButtonColor: '#dc3545'
    }).then((result) => {
      if (result.isConfirmed) {
        this.processarDescontoSaldo(checkinId, valorDesconto);
      }
    });
  }

  /**
   * 🔄 Processa o desconto do saldo
   * @param checkinId - ID do checkin
   * @param valorDesconto - Valor do desconto
   */
  private processarDescontoSaldo(checkinId: number, valorDesconto: number): void {
    this.showLoadingView();

    // Simular processamento - substituir por chamada real da API
    setTimeout(() => {
      Swal.fire({
        title: 'Sucesso!',
        text: `Desconto de ${this.formatCurrency(valorDesconto)} aplicado com sucesso!`,
        icon: 'success',
        confirmButtonText: 'OK'
      });

      // Recarregar os dados do rack
      this.loadamatriculas();
    }, 1500);
  }

  /**
   * 💰 Formatar valor em moeda
   * @param valor - Valor a ser formatado
   * @returns String formatada em moeda
   */
  private formatCurrency(valor: number): string {
    return new Intl.NumberFormat('pt-AO', {
      style: 'currency',
      currency: 'AOA'
    }).format(valor);
  }

  /**
   * 🎯 Checkout com verificação de saldo
   * @param checkinData - Dados do checkin
   */
  checkoutComSaldo(checkinData: any): void {
    if (!checkinData || !checkinData.hospedes || checkinData.hospedes.length === 0) {
      this.showErrorMessage('Dados do checkin inválidos');
      return;
    }

     this.checkout = {
          checkinsId:checkinData?.id,
          checkOutDate: new Date(),
          hospedesId: checkinData.hospedes[0]?.id,
        };

    const clienteId = checkinData.hospedes[0]?.clientes?.id;

    if (clienteId) {
      // Verificar se cliente tem saldo disponível
      Swal.fire({
        title: 'Checkout',
        text: 'Deseja verificar o saldo do cliente antes do checkout?',
        icon: 'question',
        showCancelButton: true,
        confirmButtonText: 'Verificar Saldo',
        cancelButtonText: 'Checkout Normal',
        showDenyButton: true,
        denyButtonText: 'Cancelar'
      }).then((result) => {
        if (result.isConfirmed) {
          // Abrir modal de contas do cliente
          this.abrirContasCliente(clienteId, checkinData.id);
        } else if (result.dismiss === Swal.DismissReason.cancel) {
          // Fazer checkout normal
          console.log('Fazendo checkout normal' , checkinData);
          this.onCheckOut(checkinData);
        }
        // Se denyButton, não faz nada (cancela)
      });
    } else {
      // Se não tem cliente, fazer checkout normal
       console.log('Fazendo checkout normal2' , checkinData);
      this.onCheckOut(checkinData);
    }
  }
}
