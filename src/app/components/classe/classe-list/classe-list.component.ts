import { DecimalPipe } from '@angular/common';
import {  Component, Injector, OnInit, PipeTransform } from '@angular/core';
import { FormControl } from '@angular/forms';
import { ModalDismissReasons, NgbActiveModal, NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { map, startWith, takeUntil } from 'rxjs/operators';
import { Classe } from '@core/models/index';
import { ClasseService } from '@service/index';
import {BasePage} from '@shared/base-page'
import { ClasseFormComponent } from '../classe-form/classe-form.component';
import { ListDisciplinaComponent } from '../list-disciplina/list-disciplina.component';
import { Publico } from '@shared/publico';
import { Subject } from 'rxjs';

@Component({
  selector: 'app-classe-list',
  templateUrl: './classe-list.component.html',
  styleUrls: ['./classe-list.component.scss']
})
export class ClasseListComponent extends BasePage implements OnInit {
  [x: string]: any;
  private destroySubject: Subject<void> = new Subject();
  constructor(injector: Injector,
    private modalService: NgbModal,
    public activeModal: NgbActiveModal,
    public pipe: DecimalPipe,
    private publico: Publico,
    private classeService: ClasseService
    ) {
    super(injector);
  }

  classes : Classe[] = [];
  localClasse : Classe[] = [];
  public page = 1;
  public pageSize = 5;
  collectionSize = 0;
  closeResult = '';
  filter = new FormControl('');

  ngOnInit(): void {
    this.publico.verificaLincenca();
    this.loadDisciplina();
    this.filter.valueChanges.pipe(
      startWith(' '),
      map(text => this.search(text, this.pipe))
    ).subscribe(res => {
      this.classes = res;
      this.collectionSize = res.length;
    });
  }

  loadDisciplina() {
  this.showLoadingView();
    this.classeService.loadAll({}).pipe(takeUntil(this.destroySubject)).subscribe((response: any) => {
        this.localClasse = response;
        this.classes = response;
        if (this.localClasse && this.localClasse.length) {
          this.collectionSize = this.localClasse.length;

        }
        this.showContentView();
      }, error => {
        console.log('Error a efetuar requisicao', error);
       // this.showLoadingView();
      });
  }

  search(text: string, pipe: PipeTransform): Classe[] {
    return this.localClasse.filter(disc => {
      const term = text.toLowerCase();
      return disc.Classe.toLowerCase().includes(term)
           || disc.Curso.Curso1.toLowerCase().includes(term);
    });
  }

  onAddClasse() {
    this.modalService.open(ClasseFormComponent, { ariaLabelledBy: 'modal-basic-title', size: 'lg' }).result.then((result) => {
      this.closeResult = `Closed with: ${result}`;
      this.loadDisciplina();

    }
     , (reason) => {
      this.closeResult = `Dismissed ${this.getDismissReason(reason)}`;
      this.loadDisciplina();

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


  onEditDisciplina(employee: any){
    const modalref = this.modalService.open(ClasseFormComponent, { ariaLabelledBy: 'modal-basic-title', size: 'lg' });
    modalref.componentInstance.classe = employee;
    modalref.componentInstance.isReadOnly = true;
    modalref.result.then((result) => {
      this.closeResult = `Closed with: ${result}`;
      this.loadDisciplina();
    }, (reason) => {
      this.closeResult = `Dismissed ${this.getDismissReason(reason)}`;
      this.loadDisciplina();
    });
  }
  onAddDisciplina(employee: any){
    const modalref = this.modalService.open(ListDisciplinaComponent, { ariaLabelledBy: 'modal-basic-title', size: 'lg' });
    modalref.componentInstance.classe = employee;
    modalref.componentInstance.isReadOnly = true;
    modalref.result.then((result) => {
      this.closeResult = `Closed with: ${result}`;
      this.loadDisciplina();
    }, (reason) => {
      this.closeResult = `Dismissed ${this.getDismissReason(reason)}`;
      this.loadDisciplina();
    });
  }

  onDelete(id: any) {
    this.showLoadingView();
    this.classeService.delete(id).pipe(takeUntil(this.destroySubject)).subscribe((response: any) => {
      this.showMessage('Sucesso', 'Edificio atualizado com sucesso', 'success').then(()=> this.activeModal.close('Update click'));
    }, (error: any) => {
      console.log('On error ocurr', error);
      this.showMessage('Erro', 'Ocorreu um erro ao atualizar edificio, Tente novamente', 'error').then(()=> this.activeModal.close('Update click'));
    });
}

ngOnDestroy() {
  // Unsubscribe from all observables
  this.destroySubject.next();
  this.destroySubject.complete();
}

}


