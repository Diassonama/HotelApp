import { Component, Input, OnInit, Injector } from '@angular/core';
import { BasePage } from '@shared/base-page';
import { MatSelectModule } from '@angular/material/select';
import {
  FormBuilder,
  FormControl,
  FormGroup,
  Validators,
  AbstractControl,
  FormGroupDirective,
  ValidatorFn,
  ValidationErrors,
} from '@angular/forms';
//import { NgbActiveModal, NgbDateStruct, NgbModal } from '@ng-bootstrap/ng-bootstrap';
import {
  NgbModal,
  NgbActiveModal,
  NgbDateStruct,
  NgbModalOptions,
  NgbModalRef,
  ModalDismissReasons,
  NgbModalModule,
} from '@ng-bootstrap/ng-bootstrap';

import * as moment from 'moment';
//import * as _moment from 'moment';
//import { Moment } from 'moment';
import {
  AlunoService,
  UtilsService,
  AlunoContactoService,
  AlunoDocumentoService,
  AlunoFilhacaoService,
  EmpresaService,
} from '@service/index';
import { Sexo, Bairro, PaginationFilter } from '@core/models/index';
import { Observable, Subject } from 'rxjs';
import { environment } from '@env';
//import {DocumentoAlunoComponent, ContactoAlunoComponent,  MatriculaFormComponent} from '../index';
import { formatDate } from '@angular/common';

import { debounceTime, takeUntil } from 'rxjs/operators';


@Component({
  selector: 'app-empresa-form',
  templateUrl: './empresa-form.component.html',
  styleUrls: ['./empresa-form.component.scss'],
})
export class EmpresaFormComponent extends BasePage implements OnInit {
  [x: string]: any;

  private destroySubject: Subject<void> = new Subject();
  constructor(
    injector: Injector,
    public activeModal: NgbActiveModal,
    private _formBuilder: FormBuilder,
    private alunoFilhacaoService: AlunoFilhacaoService,
    private empresaService: EmpresaService,
    private modalService: NgbModal,
    private documentoservice: AlunoDocumentoService,
    private alunoservice: AlunoService,
    private contactoservice: AlunoContactoService,
    private utilservice: UtilsService
  ) {
    super(injector);
  }

  empresaForm = this._formBuilder.group({
    id: [''],
    razaoSocial: ['', Validators.required],
    telefone: ['', Validators.required],
    email: ['', Validators.required],
    endereco: ['', Validators.required],
    bairro: [''],
    cidade: [''],
    percentualDesconto: [0],
    numContribuinte: ['']
  });

  bairros: any[] = [];
  // sexo: any[] = [];
  pais: any;
  empresas: any;
  public page = 1;
  public pageSize = 5;
  closeResult = '';
  collectionSize = 0;

  termoBuscaChanged: Subject<string> = new Subject<string>();

  paginationFilter: PaginationFilter = {
    'paginationFilter.PageNumber': 1,
    'paginationFilter.PageSize': 5,
    'paginationFilter.SortBy': '',
    'paginationFilter.FieldFilter': '',
    'paginationFilter.SearchTerm': '',
    'paginationFilter.SortDirection': 'asc',
  };

  @Input() public listaRecebida: any;
  @Input() public isReadOnly: boolean = false;
  @Input() public titulo: any = 'Inserir empresa';

  //"strictPropertyInitialization": false
  ngOnInit(): void {
    this.filtro();
    if (this.isReadOnly) {

      this.loadById(this.listaRecebida);
    }
  }

  loadById(lista: any) {

    const dados = {
      id: lista.id || '',
      razaoSocial: lista.razaoSocial || '',
      endereco: lista.endereco || '',
      telefone: lista.telefone || '',
      email: lista.email || '',
      bairro: lista.bairro || '',
      cidade: lista.cidade || '',
      percentualDesconto: lista.percentualDesconto || 0,
      numContribuinte: lista.numContribuinte || ''
    };
    this.empresaForm.patchValue(dados);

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

  onSubmit() {
    this.showLoadingView();
    this.empresaService.create(this.empresaForm.value).subscribe(
      (response) => {
        this.showMessage(
          'Sucesso',
          'Empresa criado com sucesso',
          'success'
        ).then(() => this.activeModal.close('Save click'));
      },
      (error) => {
        console.log(error.message);

        this.showMessage(
          'Erro',
          'Ocorreu um erro ao criar empresa Tente novamente',
          'error'
        ).then(() => this.activeModal.close('Save click'));
      }
    );
  }

  onUpdate() {
    this.showLoadingView();
    this.empresaService
      .update(this.empresaForm.value)
      .pipe(takeUntil(this.destroySubject))
      .subscribe(
        (response) => {
          this.showMessage(
            'Sucesso',
            'Empresa atualizado com sucesso',
            'success'
          ).then(() => this.activeModal.close('Update click'));
        },
        (error) => {
          this.showMessage(
            'Erro',
            'Ocorreu um erro ao atualizar empresa, Tente novamente',
            'error'
          ).then(() => this.activeModal.close('Update click'));
        }
      );
  }

  loadData() {
    this.utilservice
      .filtroPais(this.paginationFilter)
      .pipe(takeUntil(this.destroySubject))
      .subscribe(
        (response: any) => {
          this.pais = response.data;
          this.paginationFilter['paginationFilter.PageNumber'] =
            response.currentPage;
          this.collectionSize = response.totalCount;
          this.showContentView();
        },
        (error) => {
          console.log('Error a efetuar requisicao', error);
          // this.showLoadingView();
        }
      );

    this.empresaService
      .loadAll({})
      .pipe(takeUntil(this.destroySubject))
      .subscribe(
        (response: any) => {
          this.empresas = response.data;
        },
        (error) => {
          console.log('Error on request', error);
        }
      );
  }

  pageChanged(event: any) {
    this.paginationFilter['paginationFilter.PageNumber'] = event;
    this.filtro();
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

  ngOnDestroy() {
    // Unsubscribe from all observables
    this.destroySubject.next();
    this.destroySubject.complete();
  }
}
