import { Component, Injector, Input, OnInit } from '@angular/core';
import { FormBuilder, Validators } from '@angular/forms';
import { NgbActiveModal} from '@ng-bootstrap/ng-bootstrap';
import { PerfilService} from '@service/index';
import { Role } from '@core/models/index';
import { BasePage } from '@shared/base-page';
import { Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';


@Component({
  selector: 'app-perfil-form',
  templateUrl: './perfil-form.component.html',
  styleUrls: ['./perfil-form.component.scss']
})
export class PerfilFormComponent extends BasePage implements OnInit {
  [x: string]: any;
  private destroySubject: Subject<void> = new Subject();
  constructor(injector: Injector , public activeModal: NgbActiveModal,
    private _formBuilder: FormBuilder,
    private perfilService: PerfilService,) { super(injector);  }

    PerfilForm  =  this._formBuilder.group({
      id: [''],
      nome: ['', Validators.required],

    });

role = {nome :''};
    @Input() public dados: any;
    @Input() public isReadOnly: boolean = false;

  ngOnInit(): void {
      if (this.isReadOnly) {
        console.log(this.dados);
        this.loadById();
      }
  }

  loadById() {
    this.PerfilForm.get('id')?.setValue(this.dados.id);
    this.PerfilForm.get('nome')?.setValue(this.dados.name);
  }

  onSubmit() {
      this.showLoadingView();


    this.role.nome = this.PerfilForm.get('nome')?.value;

      console.log('Form Value to submmit', this.PerfilForm.value);
      this.perfilService.create(this.role).pipe(takeUntil(this.destroySubject)).subscribe((response: any) => {
        this.showMessage('Sucesso', 'perfil criado com sucesso', 'success').then(() => this.activeModal.close('Save click'));
      }, (error: any) => {
        this.showMessage('Erro', 'Ocorreu um erro ao criar perfil Tente novamente', 'error').then(() => this.activeModal.close('Save click'));
      });
  }

  onUpdate() {
      this.showLoadingView();
      this.perfilService.update(this.PerfilForm.value).pipe(takeUntil(this.destroySubject)).subscribe((response: any) => {
        this.showMessage('Sucesso', 'perfil atualizado com sucesso', 'success').then(()=> this.activeModal.close('Update click'));
      }, (error: any) => {
        this.showMessage('Erro', 'Ocorreu um erro ao atualizar perfil, Tente novamente', 'error').then(()=> this.activeModal.close('Update click'));
      });
  }

  ngOnDestroy() {
    // Unsubscribe from all observables
    this.destroySubject.next();
    this.destroySubject.complete();
  }
}
