import { Component,Injector, Input, OnInit} from '@angular/core';
import { BasePage } from '@shared/base-page';
import { PerfilService } from '@service/perfil.service';
import { Perfil } from '@core/models/index';
import {  Subject } from 'rxjs';
import { DecimalPipe } from '@angular/common';
import { ModalDismissReasons, NgbActiveModal, NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { PerfilFormComponent } from '../perfil-form/perfil-form.component';
import { takeUntil } from 'rxjs/operators';


@Component({
  selector: 'app-perfil-list',
  templateUrl: './perfil-list.component.html',
  styleUrls: ['./perfil-list.component.scss']
})
export class PerfilListComponent extends BasePage implements OnInit {
  [x: string]: any;
  private destroySubject: Subject<void> = new Subject();
  Math = Math; // Allow Math usage in template

  constructor(injector: Injector, private perfilService: PerfilService, public pipe: DecimalPipe, private modalService: NgbModal, public activeModal: NgbActiveModal,) {
    super(injector);
  }

  @Input() selected : string;
  perfil: Perfil[] = [];
  error$ = new Subject<boolean>();
  public page = 1;
  public pageSize = 5;
  localPerfil : Perfil[] = [];
  collectionSize = 0;
  closeResult = '';

  ngOnInit(): void {
    this.lista();
  }

  lista() {
    this.perfilService.loadAll({}).pipe(takeUntil(this.destroySubject)).subscribe((data: any) => {
      this.perfil = data.data;
      this.localPerfil = data.data;
       if (this.localPerfil && this.localPerfil.length) {
        this.collectionSize = this.localPerfil.length;
      }
    });
  }

  applyFilter(filterValue: string) {
    let filterValueLower = filterValue.toLowerCase();
    if(filterValue === '' ) {
        this.lista();
    }
    else {
      this.perfil = this.localPerfil.filter((perfil) =>
        perfil.NivelDescricao?.toLowerCase().includes(filterValueLower)
      );
    }
 }

  onAdd() {
    this.modalService.open(PerfilFormComponent, { ariaLabelledBy: 'modal-basic-title', size: 'lg' }).result.then((result) => {
      this.closeResult = `Closed with: ${result}`;
      this.lista();
    }
     , (reason) => {
      this.closeResult = `Dismissed ${this.getDismissReason(reason)}`;
      this.lista();
    });
  }

  onEdit(employee: any){
    const modalref = this.modalService.open(PerfilFormComponent, { ariaLabelledBy: 'modal-basic-title', size: 'lg' });
    modalref.componentInstance.dados = employee;
    modalref.componentInstance.isReadOnly = true;
    modalref.result.then((result) => {
      this.closeResult = `Closed with: ${result}`;
      this.lista();
    }, (reason) => {
      this.closeResult = `Dismissed ${this.getDismissReason(reason)}`;
      this.lista();
    });
  }
  onDelete(id: any) {
    this.showLoadingView();
    this.perfilService.delete(id).pipe(takeUntil(this.destroySubject)).subscribe((response: any) => {
      this.showMessageWithConfirm('Sucesso', 'Menu atualizado com sucesso', 'success').then(()=> this.activeModal.close('Update click'));
    }, (error: any) => {
      this.showMessage('Erro', 'Ocorreu um erro ao atualizar perfil, Tente novamente', 'error').then(()=> this.activeModal.close('Update click'));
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

  // Track by function for better performance
  trackByFn(index: number, item: any): any {
    return item.id || item.Id || index;
  }

  ngOnDestroy() {
    // Unsubscribe from all observables
    this.destroySubject.next();
    this.destroySubject.complete();
  }
}
