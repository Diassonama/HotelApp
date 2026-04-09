import { DecimalPipe } from '@angular/common';
import {  Component, Injector, Input, OnInit, PipeTransform } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { NgbActiveModal, NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { UtilsService, TurmaService, TipoApartamentoService } from '@service/index';
//import {Turno, Classe, DadosPessoais } from '@core/models/index';
import {BasePage} from '@shared/base-page';
import { Observable, Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';



@Component({
  selector: 'app-turma-form',
  templateUrl: './turma-form.component.html',
  styleUrls: ['./turma-form.component.scss']
})
export class TurmaFormComponent extends BasePage  implements OnInit {
  [x: string]: any;
  private destroySubject: Subject<void> = new Subject();
  constructor(injector: Injector , public activeModal: NgbActiveModal,
    private _formBuilder: FormBuilder,
    private modalService: NgbModal,
    private turmaService: TurmaService,
    private tipoQuartoService: TipoApartamentoService,
    private utilservice: UtilsService) { super(injector);  }

    TurmaForm  =  this._formBuilder.group({
      Id: [''],
      Codigo: ['', Validators.required],
      TipoApartamentosId: ['', Validators.required],
    });

   // classe: Observable<Classe[]>;
    @Input() public turma: any;
    @Input() public isReadOnly: boolean = false;
    titulo = "Inserir Apartamento";

    tipo: any;
  ngOnInit(): void {
      this.loadData();
       if (this.isReadOnly) {
        this.setTituloEApartamento("Alterar Apartamento");
      }
  }
  loadById() {
    this.TurmaForm.patchValue({
      Codigo: this.turma.codigo,
      TipoApartamentosId: this.turma.tipoApartamentos.id,
      Id:this.turma.id
    });
  }
  private setTituloEApartamento(titulo: string): void {
    this.titulo = titulo;
    this.loadById();
  }

  onSubmit() {
      this.showLoadingView();
      this.turmaService.create(this.TurmaForm.value).pipe(takeUntil(this.destroySubject)).subscribe((response: any) => {
        this.showMessage('Sucesso', 'Apartamento criado com sucesso', 'success').then(() => this.activeModal.close('Save click'));
      }, (error: any) => {
        this.showMessage('Erro', 'Ocorreu um erro ao criar apartamento Tente novamente', 'error').then(() => this.activeModal.close('Save click'));
      });
  }

  loadData(){
    this.tipoQuartoService.list().pipe(takeUntil(this.destroySubject)).subscribe((res: any) => {
      this.tipo = res.data ;
    });
  }

  onUpdate() {
      this.showLoadingView();
      this.turmaService.update(this.TurmaForm.value).pipe(takeUntil(this.destroySubject)).subscribe((response: any) => {
        this.showMessage('Sucesso', 'Apartamento atualizado com sucesso', 'success').then(()=> this.activeModal.close('Update click'));
      }, (error: any) => {
        console.log('On error ocurr', error);
        this.showMessage('Erro', 'Ocorreu um erro ao atualizar apartamento, Tente novamente', 'error').then(()=> this.activeModal.close('Update click'));
      });
  }

  ngOnDestroy() {
    // Unsubscribe from all observables
    this.destroySubject.next();
    this.destroySubject.complete();
  }
}

