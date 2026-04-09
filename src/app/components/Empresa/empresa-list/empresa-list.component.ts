import { DecimalPipe } from '@angular/common';
import { Component, OnInit, OnDestroy } from '@angular/core';
import { FormControl } from '@angular/forms';
import { ModalDismissReasons, NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { debounceTime, takeUntil } from 'rxjs/operators';
import { Subject } from 'rxjs';

import { EmpresaFormComponent } from '../empresa-form/empresa-form.component';
import { EmpresaService } from '@service/index';




// Interface simples para paginação
interface PaginationFilter {
  'paginationFilter.PageNumber': number;
  'paginationFilter.PageSize': number;
  'paginationFilter.SortBy': string;
  'paginationFilter.FieldFilter': string;
  'paginationFilter.SearchTerm': string;
  'paginationFilter.SortDirection': string;
}

@Component({
  selector: 'app-empresa-list',
  templateUrl: './empresa-list.component.html',
  styleUrls: ['./empresa-list.component.scss']
})
export class EmpresaListComponent implements OnInit, OnDestroy {

  // Observables e gerência de ciclo de vida
  private destroySubject: Subject<void> = new Subject<void>();
  public termoBuscaChanged: Subject<string> = new Subject<string>();

  //#region  "Dados e configurações"

  public lista: any[] = [];
  public page = 1;
  public pageSize = 5;
  public collectionSize = 0;
  public filter = new FormControl('');
  closeResult;

  // Propriedades para mat-table
  public displayedColumns: string[] = ['nome', 'telefone', 'email', 'endereco', 'acoes'];
  public Math = Math; // Para usar Math.min no template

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
    private modalService: NgbModal,
    public pipe: DecimalPipe,
    private empresaService: EmpresaService // Supondo que exista um serviço para gerenciar empresas
  ) {}

  ngOnInit(): void {
    this.configurarFiltro();
    this.carregarDados();
  }

  ngOnDestroy(): void {
    this.destroySubject.next();
    this.destroySubject.complete();
  }

  private carregarDados(): void {

    this.empresaService.loadAll(this.paginationFilter).pipe(takeUntil(this.destroySubject)).subscribe((data: any) => {
    console.log('Dados carregados:', data.data);

      this.lista = data.data;
      this.collectionSize = data.totalCount || this.lista.length; // Ajuste para totalCount se disponível
    });
    // Simulação de dados para demonstração

   // this.collectionSize = this.lista.length;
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
    this.abrirModal(EmpresaFormComponent, null, false);
  }

  public abrirFormularioEditar(lista: any): void {
    console.log('Dados carregados:', lista);
    this.abrirModal(EmpresaFormComponent, lista, true);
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
