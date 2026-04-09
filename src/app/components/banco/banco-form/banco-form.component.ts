import {  Component, Injector, Input, OnInit } from '@angular/core';
import { FormBuilder, Validators } from '@angular/forms';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { UtilsService, BancoService } from '@service/index';
import {BasePage} from '@shared/base-page';
import { Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';


@Component({
  selector: 'app-banco-form',
  templateUrl: './banco-form.component.html',
  styleUrls: ['./banco-form.component.scss']
})
export class BancoFormComponent extends BasePage implements OnInit {
  [x: string]: any;
  private destroySubject: Subject<void> = new Subject();
  constructor(injector: Injector , public activeModal: NgbActiveModal,
    private _formBuilder: FormBuilder,
    private fb: FormBuilder,
    private bancoService: BancoService,
    private utilservice: UtilsService) { super(injector);  }

     BancoForm   =  this._formBuilder.group({
      IdBanco: [''],
      Banco1: ['', Validators.required],
      Sigla: ['', Validators.required],
      Situacao: ['SIM']
    });

    @Input() public data: any;
    @Input() public title: string = 'Registrar';
    @Input() public isReadOnly: boolean = false;

  ngOnInit(): void {
       if (this.isReadOnly) {
        this.loadById();
      }
  }

  loadById() {
    this.BancoForm.get('IdBanco')?.setValue(this.data.IdBanco);
    this.BancoForm.get('Banco1')?.setValue(this.data.Banco1);
    this.BancoForm.get('Sigla')?.setValue(this.data.Sigla);
  }

  onSubmit() {
      this.showLoadingView();
      this.BancoForm.get('IdBanco')?.setValue(0);
      this.bancoService.create(this.BancoForm.value).pipe(takeUntil(this.destroySubject)).subscribe((response: any) => {
        this.showMessage('Sucesso', 'Banco Criado com sucesso', 'success').then(() => this.activeModal.close('Save click'));
      }, (error: any) => {
        this.showMessage('Erro', 'Ocorreu um erro ao criar Banco Tente novamente', 'error').then(() => this.activeModal.close('Save click'));
      });
  }

  onUpdate() {
      this.showLoadingView();
      this.bancoService.update(this.BancoForm.value).subscribe((response: any) => {
        this.showMessage('Sucesso', 'Banco atualizado com sucesso', 'success').then(()=> this.activeModal.close('Update click'));
      }, (error: any) => {
        this.showMessage('Erro', 'Ocorreu um erro ao atualizado Banco, Tente novamente', 'error').then(()=> this.activeModal.close('Update click'));
      });
  }

  ngOnDestroy() {
    // Unsubscribe from all observables
    this.destroySubject.next();
    this.destroySubject.complete();
  }

}
