import { DecimalPipe } from '@angular/common';
import { Component, Injector, OnInit, PipeTransform } from '@angular/core';
import { FormControl } from '@angular/forms';
import { ModalDismissReasons, NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { debounceTime, map, startWith, takeUntil } from 'rxjs/operators';
import {
  Turma,
  ListaNominal,
  Config,
  PaginationFilter,
  Pagination,
} from '@core/models/index';
import { TurmaService, ReportServerService } from '@service/index';
import { TurmaFormComponent } from '../turma-form/turma-form.component';
import { BasePage } from '@shared/base-page';
import { Publico } from '@shared/publico';
import { Subject } from 'rxjs';

@Component({
  selector: 'app-turma-list',
  templateUrl: './turma-list.component.html',
  styleUrls: ['./turma-list.component.scss'],
})
export class TurmaListComponent extends BasePage implements OnInit {
  [x: string]: any;
  private destroySubject: Subject<void> = new Subject();
  constructor(
    injector: Injector,
    private modalService: NgbModal,
    public pipe: DecimalPipe,
    private publico: Publico,
    private reportServico: ReportServerService,
    private turmaService: TurmaService
  ) {
    super(injector);
  }

  turmas: Turma[] = [];
  localTurmas: Turma[] = [];
  listaNominal: any;
  displayedColumns: string[] = ['codigo', 'tipoApartamento', 'acoes'];
  Math = Math; // Para usar Math.min no template
  //public pagination = {} as Pagination;
  public page = 1;
  public pageSize = 5;
  config: any;
  termoBuscaChanged: Subject<string> = new Subject<string>();
  collectionSize = 0;
  closeResult = '';
  filter = new FormControl('');
  validar = {
    Ano: 0,
    Turma: 0,
    Tipo: '',
  };

  // Objeto que segue a estrutura definida pela interface
  paginationFilter: PaginationFilter = {
    'paginationFilter.PageNumber': 1,
    'paginationFilter.PageSize': 5,
    'paginationFilter.SortBy': '',
    'paginationFilter.FieldFilter': '',
    'paginationFilter.SearchTerm': '',
    'paginationFilter.SortDirection': 'asc',
  };

  ngOnInit(): void {
    this.config = {
      PageSize: 5,
      currentPage: 1,
      FieldFilter: '',
      SortBy: '',
      PageNumber: 1,
    };

    /*   this.setPaginationFilterValues({
      "paginationFilter.PageNumber": 1,
      "paginationFilter.PageSize": 10,
      "paginationFilter.FieldFilter": "",
      "paginationFilter.SortBy": "date",
      "paginationFilter.SortDirection": "desc",
    }); */

    this.publico.verificaLincenca();

    this.loadData();
  }

  setPaginationFilterValues(values: { [key: string]: string | number }) {
    for (const [key, value] of Object.entries(values)) {
      this.paginationFilter[key] = value;
    }
  }
  loadData() {
    this.showLoadingView();
    this.turmaService.filtro(this.paginationFilter).pipe(takeUntil(this.destroySubject)).subscribe(
        (response: any) => {

          this.localTurmas = response.data;
          this.turmas = response.data;
          this.paginationFilter['paginationFilter.PageNumber'] = response.currentPage;
          this.collectionSize = response.totalCount;
          this.showContentView();
        },
        (error) => {
          console.log('Error a efetuar requisicao', error);
          // this.showLoadingView();
        }
      );
  }

  pageChanged(event: any) {
    this.paginationFilter['paginationFilter.PageNumber'] = event;
    this.filtro();
  }

  applyFilter(filterValue: string) {
    if (this.termoBuscaChanged.observers.length === 0) {
      this.termoBuscaChanged.pipe(debounceTime(1000)).subscribe((filtrarPor) => {
          this.paginationFilter["paginationFilter.FieldFilter"] = filtrarPor;
          this.filtro();
        });
    }
    this.termoBuscaChanged.next(filterValue);
  }

  filtro() {
    this.paginationFilter["paginationFilter.FieldFilter"] = this.paginationFilter["paginationFilter.FieldFilter"] || "";
    this.paginationFilter['paginationFilter.PageSize'] = this.pageSize;
    this.loadData();
  }

  report(data: any, Tipo: any) {
    this.validar.Ano = parseInt(data.Ano);
    this.validar.Turma = data.IdTurma;
    this.validar.Tipo = Tipo;
    this.reportServico
      .listaNominal(this.validar)
      .pipe(takeUntil(this.destroySubject))
      .subscribe((response: Blob | MediaSource) => {
        const fileURL = URL.createObjectURL(response);
        const link = document.createElement('a');
        link.href = fileURL;
        link.download = 'ListaNominal.pdf';
        link.click();
        window.URL.revokeObjectURL(link.href);
      });
  }

  onAddTurma() {
    this.modalService
      .open(TurmaFormComponent, {
        ariaLabelledBy: 'modal-basic-title',
        size: 'lg',
      })
      .result.then((result) => {
          this.closeResult = `Closed with: ${result}`;
          this.filtro();
        },
        (reason) => {
          this.closeResult = `Dismissed ${this.getDismissReason(reason)}`;
          this.filtro();
        }
      );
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
  onEditTurma(employee: any) {
    const modalref = this.modalService.open(TurmaFormComponent, {
      ariaLabelledBy: 'modal-basic-title',
      size: 'lg',
    });
    modalref.componentInstance.turma = employee;
    modalref.componentInstance.isReadOnly = true;
    modalref.result.then(
      (result) => {
        this.closeResult = `Closed with: ${result}`;
        console.log('fechou');

        this.filtro();
      },
      (reason) => {
        this.closeResult = `Dismissed ${this.getDismissReason(reason)}`;
        this.filtro();
      }
    );
  }
  ngOnDestroy() {
    // Unsubscribe from all observables
    this.destroySubject.next();
    this.destroySubject.complete();
  }
}
