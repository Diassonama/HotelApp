import { DecimalPipe } from '@angular/common';
import { Component, Injector, OnInit, PipeTransform } from '@angular/core';
import { FormControl } from '@angular/forms';
import { ModalDismissReasons, NgbActiveModal, NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { map, startWith, takeUntil } from 'rxjs/operators';
import { Banco } from '@core/models/index';
import { BancoService } from '@service/index';
import { BasePage } from '@shared/base-page'
import { BancoFormComponent } from '../banco-form/banco-form.component';
import { Subject } from 'rxjs';



@Component({
  selector: 'app-banco-list',
  templateUrl: './banco-list.component.html',
  styleUrls: ['./banco-list.component.scss']
})
export class BancoListComponent extends BasePage implements OnInit {
  [x: string]: any;
  private destroySubject: Subject<void> = new Subject();
  constructor(injector: Injector,
    private modalService: NgbModal,
    public activeModal: NgbActiveModal,
    public pipe: DecimalPipe,
    private bancoService: BancoService
  ) {
    super(injector);
  }

  bancos: Banco[] = [];
  localBanco: Banco[] = [];
  public page = 1;
  public pageSize = 5;
  collectionSize = 0;
  closeResult = '';
  filter = new FormControl('');

  ngOnInit(): void {

    this.loadData();
    this.filter.valueChanges.pipe(
      startWith(' '),
      map(text => this.search(text, this.pipe))
    ).subscribe(res => {
      this.bancos = res;
      this.collectionSize = res.length;
    });
  }

  loadData() {
    this.showLoadingView();
    this.bancoService.loadAll({}).pipe(takeUntil(this.destroySubject)).subscribe((response: any) => {
      this.localBanco = response;
      this.bancos = response;
      if (this.localBanco && this.localBanco.length) {
        this.collectionSize = this.localBanco.length;
      }
      this.showContentView();
    }, error => {
      console.log('Error a efetuar requisicao', error);
      // this.showLoadingView();
    });
  }

  search(text: string, pipe: PipeTransform): Banco[] {
    return this.localBanco.filter(disc => {
      const term = text.toLowerCase();
      return disc.Banco1.toLowerCase().includes(term)
          || disc.Sigla.toLowerCase().includes(term)

        ;
    });
  }

  onAdd() {
    this.modalService.open(BancoFormComponent, { ariaLabelledBy: 'modal-basic-title', size: 'lg' }).result.then((result) => {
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
    const modalref = this.modalService.open(BancoFormComponent, { ariaLabelledBy: 'modal-basic-title', size: 'lg' });
    modalref.componentInstance.data = employee;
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
    this.bancoService.delete(id).pipe(takeUntil(this.destroySubject)).subscribe((response: any) => {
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
