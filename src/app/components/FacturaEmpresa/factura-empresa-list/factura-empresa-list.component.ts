import { DecimalPipe } from '@angular/common';
import { Component, Injector, OnInit, OnDestroy } from '@angular/core';
import { FormControl } from '@angular/forms';
import { ModalDismissReasons, NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { debounceTime, takeUntil } from 'rxjs/operators';
import { Subject } from 'rxjs';
import { MatTableDataSource } from '@angular/material/table';

import { Turma, PaginationFilter } from '../../../core/models/index';
import { TurmaService, ReportServerService, EmpresaService, FacturaEmpresaService } from '../../../core/services/index';
import { BasePage } from '../../../shared/base-page';
import { Publico } from '../../../shared/publico';
import { FacturaEmpresaFormComponent } from '../factura-empresa-form/factura-empresa-form.component';

@Component({
  selector: 'app-factura-empresa-list',
  templateUrl: './factura-empresa-list.component.html',
  styleUrls: ['./factura-empresa-list.component.scss']
})

export class FacturaEmpresaListComponent extends BasePage implements OnInit, OnDestroy {

  // Adicionar Math para usar no template
  Math = Math;

  private destroySubject: Subject<void> = new Subject<void>();
  public termoBuscaChanged: Subject<string> = new Subject<string>();

  //#region  "Dados e configurações"

  public lista: any[] = [];
  public dataSource = new MatTableDataSource<any>([]);
  public displayedColumns: string[] = ['nomeEmpresa', 'quantidadeDeFaturas', 'valorTotalDivida', 'acoes'];
  public page = 1;
  public pageSize = 5;
  public collectionSize = 0;
  public filter = new FormControl('');
  closeResult;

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
    private reportServico: ReportServerService,
    private facturaEmpresaService: FacturaEmpresaService,
    private empresaService: EmpresaService
  ) {
    super(injector);
  }

  ngOnInit(): void {
    this.verificarLicenca();
    this.configurarFiltro();
    this.carregarDados();
  }

  ngOnDestroy(): void {
    this.destroySubject.next();
    this.destroySubject.complete();
  }

  private verificarLicenca(): void {
    this.publico.verificaLincenca();
  }


  private carregarDados(): void {
    this.paginationFilter['paginationFilter.PageSize'] = this.pageSize;

    this.facturaEmpresaService.empresasComDividas(this.paginationFilter)
      .pipe(takeUntil(this.destroySubject))
      .subscribe(
        (response: any) => {
          this.lista = response.data;
          this.dataSource.data = response.data;
          this.collectionSize = response.totalCount;
          this.paginationFilter['paginationFilter.PageNumber'] = response.currentPage;
        },
        (error) => {
          console.error('Erro ao carregar os dados:', error);
        }
      );
  }

  //#region "Filtros"
  private configurarFiltro(): void {
    this.termoBuscaChanged
      .pipe(debounceTime(1000), takeUntil(this.destroySubject))
      .subscribe((valor) => {
        this.paginationFilter['paginationFilter.FieldFilter'] = valor;
        this.carregarDados();
      });
  }
  // Eventos de página e filtro
  public alterarPagina(event: number): void {
    this.paginationFilter['paginationFilter.PageNumber'] = event;
    this.carregarDados();
  }

  public aplicarFiltro(valor: string): void {
    this.termoBuscaChanged.next(valor);

  }

  // Modal: Adicionar/Editar
  public abrirFormularioAdicionar(): void {
    this.abrirModal(FacturaEmpresaFormComponent, null, false);
  }

  public abrirFormularioEditar(lista: any): void {
    this.abrirModal(FacturaEmpresaFormComponent, lista, true);
  }

  private abrirModal(componente: any, lista: any | null, somenteLeitura: boolean): void {
    const modalRef = this.modalService.open(componente, {
      ariaLabelledBy: 'modal-basic-title',
      size: 'lg',
    });

    if (lista) {
      modalRef.componentInstance.listaRecebida = lista;
    }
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
  //#endregion
}
