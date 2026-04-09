import { Component, Injector, OnInit, PipeTransform } from '@angular/core';
import { AlunoService } from '../../core/services/aluno.service';
import { NgbModal, NgbActiveModal, NgbModalOptions, NgbModalRef, ModalDismissReasons, NgbModalModule } from '@ng-bootstrap/ng-bootstrap';
import { Aluno } from '../../core/models/aluno';
import {AlunoFormComponent, MatriculaFormComponent} from '@component/index';
import { BasePage } from 'app/shared/base-page';
import { FormControl } from '@angular/forms';
import { debounceTime, map, startWith, takeUntil } from 'rxjs/operators';
import { DecimalPipe } from '@angular/common';
import { environment } from  '@env';
import { Route, Router } from '@angular/router';
import { Publico } from '@shared/publico';
import { Subject } from 'rxjs';
import { PaginationFilter } from '@core/models';


@Component({
  selector: 'app-aluno',
  templateUrl: './aluno.component.html',
  styleUrls: ['./aluno.component.scss']
})
export class AlunoComponent extends BasePage implements OnInit {
  [x: string]: any;
  private destroySubject: Subject<void> = new Subject();

  // Propriedades para a tabela Material
  displayedColumns: string[] = ['nome', 'dataAniversario', 'generos', 'acoes'];

  constructor(injector: Injector,private alunoservice: AlunoService,
    private modalService: NgbModal, private route: Router,
    private publico: Publico,  public activeModal: NgbActiveModal,
    public pipe: DecimalPipe) {super(injector);}

alunos : Aluno[] = [];
localalunos : Aluno[] = [];
public page = 1;
public pageSize = 5;
config: any;
collectionSize = 0;
closeResult = '';
termoBuscaChanged: Subject<string> = new Subject<string>();
filter = new FormControl('');

paginationFilter: PaginationFilter = {
  'paginationFilter.PageNumber': 1,
  'paginationFilter.PageSize': 5,
  'paginationFilter.SortBy': '',
  'paginationFilter.FieldFilter': '',
  'paginationFilter.SearchTerm': '',
  'paginationFilter.SortDirection': 'asc',
};

// Função para usar Math.min no template
  Math = Math;

  ngOnInit(): void {

    this.config = {
      itemsPerPage: 5,
    //  currentPage: 1,
      filter: "",
      page: 1,
    }
    this.publico.verificaLincenca();
    this.loadData();

  }

  pageChanged(event: any) {
    this.paginationFilter['paginationFilter.PageNumber'] = event;
    this.filtro();
   }

  loadData() {
  this.showLoadingView();
    this.alunoservice.filtro(this.paginationFilter).pipe(takeUntil(this.destroySubject)).subscribe((response: any) => {
       this.localalunos = response.data;
       this.alunos = response.data;
       this.paginationFilter['paginationFilter.PageNumber'] = response.currentPage;
       this.collectionSize = response.totalCount;
        this.showContentView();
      }, error => {
        console.log('Error a efetuar requisicao', error);
       // this.showLoadingView();
      });
  }
  filtro() {
    this.paginationFilter['paginationFilter.FieldFilter'] =
      this.paginationFilter['paginationFilter.FieldFilter'] || '';
    this.paginationFilter['paginationFilter.PageSize'] = this.pageSize;
    this.loadData();
  }

  applyFilter(filterValue: string) {

    if (this.termoBuscaChanged.observers.length === 0) {
      this.termoBuscaChanged
        .pipe(debounceTime(1000))
        .subscribe((filtrarPor) => {
          this.paginationFilter['paginationFilter.FieldFilter'] = filtrarPor;
          this.filtro();
        });
    }
    this.termoBuscaChanged.next(filterValue);
 }


  onDelete(id: any) {
    this.showLoadingView();
    this.alunoservice.delete(id).pipe(takeUntil(this.destroySubject)).subscribe((response: any) => {
      this.showMessageWithConfirm('Sucesso', 'Inquilino excluido com sucesso', 'success').then(()=> this.activeModal.close('Update click'));
    }, (error: any) => {
      this.showMessage('Erro', 'Ocorreu um erro ao excluir Inquilino, Tente novamente', 'error').then(()=> this.activeModal.close('Update click'));
    });
}

  getUrlPath(finalPath: string): string {
    return environment.API_URL_BASE + '/Image/' + finalPath;
  }



  onAddMatricula(aluno: any) {
    const modalref =  this.modalService.open(MatriculaFormComponent, { ariaLabelledBy: 'modal-basic-title', size: 'sm'  });
    modalref.componentInstance.aluno = aluno;
    modalref.result.then((result) => {
      this.closeResult = `Closed with: ${result}`;
      this.loadData();
    }
     , (reason) => {
      this.closeResult = `Dismissed ${this.getDismissReason(reason)}`;
      console.log('Modal close result', this.closeResult);
    });
  }


  onAddAluno() {
    this.modalService.open(AlunoFormComponent, { ariaLabelledBy: 'modal-basic-title', size: 'md' }).result.then((result) => {
      this.closeResult = `Closed with: ${result}`;
      this.loadData();

    }
     , (reason) => {
      this.closeResult = `Dismissed ${this.getDismissReason(reason)}`;
      console.log('Modal close result', this.closeResult);
      this.loadData();

    });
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

  onEditEmployee(employee: any){
    const modalref = this.modalService.open(AlunoFormComponent, { ariaLabelledBy: 'modal-basic-title', size: 'md' });
    modalref.componentInstance.aluno = employee;
    modalref.componentInstance.isReadOnly = true;
    modalref.componentInstance.titulo = "Alterar cliente";
    modalref.result.then((result) => {
      this.closeResult = `Closed with: ${result}`;
      console.log('Modal close result', this.closeResult);
      this.loadData();
    }, (reason) => {
      this.closeResult = `Dismissed ${this.getDismissReason(reason)}`;
      console.log('Modal close result', this.closeResult);
      this.loadData();
    });
  }
  ngOnDestroy() {
    // Unsubscribe from all observables
    this.destroySubject.next();
    this.destroySubject.complete();
  }
}
