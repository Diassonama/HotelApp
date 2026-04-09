import { Component, Injector, OnInit, ChangeDetectorRef } from '@angular/core';
import { map, takeUntil } from 'rxjs/operators';
import { ActivatedRoute, Router } from '@angular/router';
import { Subject } from 'rxjs';
import { NgbActiveModal, NgbModal } from '@ng-bootstrap/ng-bootstrap';
import Swal from 'sweetalert2';

// Componentes específicos
import { CheckinFormComponent } from '../../Checkin/checkin-form/checkin-form.component';
import { TransferirHospedeComponent } from '../transferir-hospede/transferir-hospede.component';

// Services (usando caminhos absolutos)
import { MatriculaService } from 'app/core/services/matricula.service';
import { ReportServerService } from 'app/core/services/report-server.service';
import { TurmaService } from 'app/core/services/turma.service';
import { DataService } from 'app/core/services/data.service';
import { CheckinService } from 'app/core/services/checkin.service';
import { CaixaService } from 'app/core/services/caixa.service';
import { BasePage } from 'app/shared/base-page';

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

  ngOnInit(): void {
    this.loadamatriculas();
    this.tooltipVisible = false;
    this.tooltipX = 0;
    this.tooltipY = 0;
  }

  ngOnDestroy() {
    this.destroySubject.next();
    this.destroySubject.complete();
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
    // Implementar lógica do estado do botão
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
        return '#f44336';
      case 'livre':
        return '#4caf50';
      case 'reservado':
        return '#ff9800';
      case 'limpeza':
        return '#2196f3';
      case 'manutencao':
        return '#9c27b0';
      default:
        return '#607d8b';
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
