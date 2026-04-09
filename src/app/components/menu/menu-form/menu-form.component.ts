import { Component, Injector, Input, OnInit, OnDestroy } from '@angular/core';
import { FormBuilder, Validators } from '@angular/forms';
import { NgbActiveModal, NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { Menu } from '../../../core/models/index';
import { MenuService } from '../../../core/services/menu.service';
import { BasePage } from '../../../shared/base-page';
import { Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';

@Component({
  selector: 'app-menu-form',
  templateUrl: './menu-form.component.html',
  styleUrls: ['./menu-form.component.scss']
})
export class MenuFormComponent extends BasePage implements OnInit, OnDestroy {
  [x: string]: any;
  private destroySubject: Subject<void> = new Subject();
  constructor(injector: Injector , public activeModal: NgbActiveModal,
    private _formBuilder: FormBuilder,
    private modalService: NgbModal,
    private menuService: MenuService) { 
    super(injector);  
  }

    MenuForm  =  this._formBuilder.group({
      IdMenu: [''],
      Nome: ['', Validators.required],
      Path: ['', Validators.required],
      PreIcon: ['', Validators.required],
      PostIcon: ['', Validators.required]
    });


    menus: Menu[];
    @Input() public dados: any;
    @Input() public isReadOnly: boolean = false;

  ngOnInit(): void {
      if (this.isReadOnly) {
        console.log(this.dados);
        this.loadById();
      }
  }

  loadById() {
    this.MenuForm.get('IdMenu')?.setValue(this.dados.IdMenu || this.dados.id);
    this.MenuForm.get('Nome')?.setValue(this.dados.Nome || this.dados.nome);
    this.MenuForm.get('Path')?.setValue(this.dados.Path || this.dados.path);
    this.MenuForm.get('PreIcon')?.setValue(this.dados.PreIcon || this.dados.preIcon);
    this.MenuForm.get('PostIcon')?.setValue(this.dados.PostIcon || this.dados.postIcon);
  }

  onSubmit() {
      this.showLoadingView();
      this.menuService.create(this.MenuForm.value).pipe(takeUntil(this.destroySubject)).subscribe((response: any) => {
        this.showMessage('Sucesso', 'Menu Criado com sucesso', 'success').then(() => this.activeModal.close('Save click'));
      }, (error: any) => {
        this.showMessage('Erro', 'Ocorreu um erro ao criar Menu Tente novamente', 'error').then(() => this.activeModal.close('Save click'));
      });
  }

  onUpdate() {
      this.showLoadingView();
      this.menuService.update(this.MenuForm.value).pipe(takeUntil(this.destroySubject)).subscribe((response: any) => {
        this.showMessage('Sucesso', 'Menu atualizado com sucesso', 'success').then(()=> this.activeModal.close('Update click'));
      }, (error: any) => {
        this.showMessage('Erro', 'Ocorreu um erro ao atualizar Menu, Tente novamente', 'error').then(()=> this.activeModal.close('Update click'));
      });
  }
  ngOnDestroy() {
    // Unsubscribe from all observables
    this.destroySubject.next();
    this.destroySubject.complete();
  }

}
