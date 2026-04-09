import { Component, Inject, Injector, Input, OnInit } from '@angular/core';
import { FormBuilder, Validators } from '@angular/forms';
import {
  NgbActiveModal,
  NgbModal,
} from '@ng-bootstrap/ng-bootstrap';
import { Subject } from 'rxjs';
import { BasePage } from '@shared/base-page';
import { CaixaService } from '@service/index';
import { takeUntil } from 'rxjs/operators';
//import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';

@Component({
  selector: 'app-abertura-caixa',
  templateUrl: './abertura-caixa.component.html',
  styleUrls: ['./abertura-caixa.component.scss'],
})
export class AberturaCaixaComponent extends BasePage implements OnInit {
  [x: string]: any;
  private destroySubject: Subject<void> = new Subject();
  constructor(
    injector: Injector,
    public activeModal: NgbActiveModal,
    private _formBuilder: FormBuilder,
    private modalService: NgbModal,
    private fb: FormBuilder,
    private caixaService: CaixaService
  ) {
    super(injector);
  }

  CaixaForm = this._formBuilder.group({
    SaldoInicial: ['', Validators.required],
  });

  @Input() public title: string = 'Registrar';
  @Input() public isReadOnly: boolean = false;

  ngOnInit(): void {
    //this.modalRef = this.modalService.open(AberturaCaixaComponent);
  }

  onSubmit() {
    this.showLoadingView();
    this.caixaService
      .create(this.CaixaForm.value)
      .pipe(takeUntil(this.destroySubject))
      .subscribe(
        (response: any) => {
          this.showMessage(
            'Sucesso',
            'Caixa aberto com sucesso',
            'success'
          ).then(() => this.activeModal.close('Save click'));
        },
        (error: any) => {
          this.showMessage(
            'Erro',
            'Ocorreu um erro ao abrir o caixa Tente novamente',
            'error'
          ).then(() => this.activeModal.close('Save click'));
        }
      );
  }

  ngOnDestroy() {
    // Unsubscribe from all observables
    this.destroySubject.next();
    this.destroySubject.complete();
  }
}
