import { Component, Injector, OnInit, ChangeDetectorRef } from '@angular/core';
import { takeUntil } from 'rxjs/operators';
import { ActivatedRoute, Router } from '@angular/router';
import { Subject } from 'rxjs';
import { NgbActiveModal, NgbModal } from '@ng-bootstrap/ng-bootstrap';

// Importações diretas
import { MatriculaService } from 'app/core/services/matricula.service';
import { ReportServerService } from 'app/core/services/report-server.service';
import { TurmaService } from 'app/core/services/turma.service';
import { DataService } from 'app/core/services/data.service';
import { CheckinService } from 'app/core/services/checkin.service';
import { CaixaService } from 'app/core/services/caixa.service';
import { BasePage } from 'app/shared/base-page';
import { CheckinFormComponent } from 'app/components/Checkin/checkin-form/checkin-form.component';
import { TransferirHospedeComponent } from 'app/components/transferir-hospede/transferir-hospede.component';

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
    private caixaService: CaixaService,
    private dataService: DataService,
    private modalService: NgbModal,
    private route: Router
  ) {
    super(injector);
  }

  private destroySubject: Subject<void> = new Subject();
  matriculas: any[] = [];
  localmatriculas: any[] = [];
  idEdificio: any;
  aluno: any[] = [];
  Turmas: any[] = [];
  closeResult = '';
  Hospedes: any;
  apartamentoStatus: any;
  totalQuantos: any;

  // Tooltip properties
  tooltipVisible = false;
  tooltipX = 0;
  tooltipY = 0;

  checkout: any = {
    checkinsId: 0,
    checkOutDate: new Date(),
    hospedesId: 0,
  };
  CaixaId: any;

  ngOnInit(): void {
    this.loadamatriculas();
    this.tooltipVisible = false;
    this.tooltipX = 0;
    this.tooltipY = 0;

    // 📡 Configurar comunicação entre abas
    this.setupTabCommunication();
  }

  ngOnDestroy() {
    this.destroySubject.next();
    this.destroySubject.complete();
  }

  /**
   * 📡 Sistema de comunicação entre abas usando localStorage
   */
  private setupTabCommunication(): void {
    console.log('📡 Configurando comunicação entre abas...');

    // Escuta mudanças no localStorage (funciona entre abas)
    window.addEventListener('storage', (event) => {
      if (event.key === 'hotel_apartment_update') {
        console.log('🔄 Atualização detectada em outra aba:', event.newValue);

        try {
          const updateData = JSON.parse(event.newValue || '{}');
          console.log('📍 Dados da atualização:', updateData);

          if (updateData.type === 'TRANSFERENCIA') {
            console.log('🔄 TRANSFERÊNCIA DETECTADA EM OUTRA ABA - ATUALIZANDO...');
            this.loadamatriculas();
            this.cdr.detectChanges();
          }
        } catch (error) {
          console.error('❌ Erro ao processar atualização entre abas:', error);
        }
      }
    });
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
    this.apartamentoService.loadAll({}).pipe(takeUntil(this.destroySubject)).subscribe((response: any) => {
      this.localmatriculas = response[0];
      this.matriculas = response;
      console.log(response);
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

  ngEstadoDoBotao() {
    // Implementar lógica do estado do botão se necessário
  }

  // Abrir modal de transferência
  openTransferirHospede(hospede: any) {
    const modalRef = this.modalService.open(TransferirHospedeComponent, {
      size: 'lg',
      backdrop: 'static'
    });

    console.log(hospede);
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

    // 🏨 Escuta o evento de atualização dos quartos após transferência
    modalRef.componentInstance.quartosAtualizados.subscribe(() => {
      console.log('🔄 Atualizando rack de apartamentos após transferência');
      this.loadamatriculas(); // Recarrega os dados dos apartamentos
    });

    // Escuta evento de transferência realizada (opcional)
    modalRef.componentInstance.transferenciaRealizada.subscribe((evento: any) => {
      console.log('✅ Transferência realizada:', evento);
      // Aqui podem ser adicionadas outras ações necessárias
    });
  }

  ngOnCheckin(dados: any) {
    const modalref = this.modalService.open(CheckinFormComponent, {
      ariaLabelledBy: 'modal-basic-title'
    });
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
    return reason.toString();
  }

  // Métodos auxiliares para cores e estilos
  getCorSituacao(situacao: string): string {
    switch (situacao?.toLowerCase()) {
      case 'ocupado':
        return '#f44336'; // Vermelho
      case 'livre':
        return '#4caf50'; // Verde
      case 'reservado':
        return '#ff9800'; // Laranja
      case 'limpeza':
        return '#2196f3'; // Azul
      case 'manutencao':
        return '#9c27b0'; // Roxo
      default:
        return '#607d8b'; // Cinza
    }
  }

  getSituacaoIcon(situacao: string): string {
    switch (situacao?.toLowerCase()) {
      case 'ocupado':
        return 'fa-user';
      case 'livre':
        return 'fa-check';
      case 'reservado':
        return 'fa-calendar';
      case 'limpeza':
        return 'fa-broom';
      case 'manutencao':
        return 'fa-wrench';
      default:
        return 'fa-info';
    }
  }
}
