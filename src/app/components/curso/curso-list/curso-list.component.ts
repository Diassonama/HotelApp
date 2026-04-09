import { DecimalPipe } from '@angular/common';
import { Component, Injector, OnInit, PipeTransform } from '@angular/core';
import { FormControl } from '@angular/forms';
import { ModalDismissReasons, NgbActiveModal, NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { map, startWith, takeUntil } from 'rxjs/operators';
import { Curso } from '@core/models/index';
import { CursoService } from '@service/index';
import { BasePage } from '@shared/base-page'
import { CursoFormComponent } from '../curso-form/curso-form.component';
import { Publico } from '@shared/publico';
import { Subject } from 'rxjs';


@Component({
  selector: 'app-curso-list',
  templateUrl: './curso-list.component.html',
  styleUrls: ['./curso-list.component.scss']
})
export class CursoListComponent extends BasePage implements OnInit {
  [x: string]: any;
  private destroySubject: Subject<void> = new Subject();
  constructor(injector: Injector,
    private publico: Publico,
    private modalService: NgbModal,
    public activeModal: NgbActiveModal,
    public pipe: DecimalPipe,
    private cursoService: CursoService
  ) {
    super(injector);
  }

  cursos: Curso[] = [];
  localCurso: Curso[] = [];
  public page = 1;
  public pageSize = 5;
  collectionSize = 0;
  closeResult = '';
  filter = new FormControl('');

  ngOnInit(): void {
    this.publico.verificaLincenca();
    this.loadData();
    this.filter.valueChanges.pipe(
      startWith(' '),
      map(text => this.search(text, this.pipe))
    ).subscribe(res => {
      this.cursos = res;
      this.collectionSize = res.length;
    });
  }


  applyFilter(filterValue: string) {
    let filterValueLower = filterValue.toLowerCase();
    if(filterValue === '' ) {
        this.loadData();
    }
    else {
      this.cursos = this.localCurso.filter((employee) => employee.Curso1.toLowerCase().includes(filterValueLower))
    }
 }

  loadData() {
    this.showLoadingView();
    this.cursoService.loadAll({}).pipe(takeUntil(this.destroySubject)).subscribe((response: any) => {
      this.localCurso = response;
      this.cursos = response;
      if (this.localCurso && this.localCurso.length) {
        this.collectionSize = this.localCurso.length;
      }
      this.showContentView();
    }, error => {
      console.log('Error a efetuar requisicao', error);
      // this.showLoadingView();
    });
  }

  search(text: string, pipe: PipeTransform): Curso[] {
    return this.localCurso.filter(disc => {
      const term = text.toLowerCase();
      return disc.Curso1.toLowerCase().includes(term)
          || disc.Coordenador.toLowerCase().includes(term)

        ;
    });
  }

  onAdd() {
    this.modalService.open(CursoFormComponent, { ariaLabelledBy: 'modal-basic-title', size: 'lg' }).result.then((result) => {
      this.closeResult = `Closed with: ${result}`;
      this.loadData();
    }
      , (reason) => {
        this.closeResult = `Dismissed ${this.getDismissReason(reason)}`;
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

  onEdit(employee: any) {
    const modalref = this.modalService.open(CursoFormComponent, { ariaLabelledBy: 'modal-basic-title', size: 'lg' });
    modalref.componentInstance.curso = employee;
    modalref.componentInstance.title = 'Alterar';
    modalref.componentInstance.isReadOnly = true;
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

  onDelete(id: any) {
    this.showLoadingView();
    this.cursoService.delete(id).pipe(takeUntil(this.destroySubject)).subscribe((response: any) => {
      this.loadData();
      this.showMessageWithConfirm('Sucesso', 'Curso apagado com sucesso', 'success').then(() => { this.activeModal.close('Update click') });
    }, (error: any) => {
      this.loadData();
      this.showMessage('Erro', 'Ocorreu um erro ao apagar Curso, Tente novamente', 'error').then(() => this.activeModal.close('Update click'));
    });
  }
  ngOnDestroy() {
    // Unsubscribe from all observables
    this.destroySubject.next();
    this.destroySubject.complete();
  }

}
