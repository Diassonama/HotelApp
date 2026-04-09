import { Component, Input, OnInit, Injector } from '@angular/core';
import { BasePage } from '@shared/base-page';
import {MatSelectModule} from '@angular/material/select';
import { FormBuilder, FormControl, FormGroup, Validators,  AbstractControl,
  FormGroupDirective,
  ValidatorFn,
  ValidationErrors, } from '@angular/forms';
//import { NgbActiveModal, NgbDateStruct, NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { NgbModal, NgbActiveModal,  NgbDateStruct, NgbModalOptions, NgbModalRef, ModalDismissReasons, NgbModalModule } from '@ng-bootstrap/ng-bootstrap';

import * as moment from 'moment';
//import * as _moment from 'moment';
//import { Moment } from 'moment';
import {AlunoService, UtilsService, AlunoContactoService, AlunoDocumentoService, AlunoFilhacaoService, EmpresaService} from '@service/index';
import {Sexo, Bairro, PaginationFilter} from '@core/models/index';
import { Observable, Subject } from 'rxjs';
import { environment } from '@env';
import {DocumentoAlunoComponent, ContactoAlunoComponent,  MatriculaFormComponent} from '../index';
import { formatDate } from '@angular/common';
import { AlunoFilhacaoFormComponent } from '../aluno-filhacao-form/aluno-filhacao-form.component';
import { debounceTime, takeUntil } from 'rxjs/operators';
import { SwalService } from '../../shared/services/swal.service';


@Component({
  selector: 'app-aluno-form',
  templateUrl: './aluno-form.component.html',
  styleUrls: ['./aluno-form.component.scss']
})
export class AlunoFormComponent extends BasePage implements OnInit {
  [x: string]: any;

  private destroySubject: Subject<void> = new Subject();
  constructor(injector: Injector , public activeModal: NgbActiveModal,
              private _formBuilder: FormBuilder,private alunoFilhacaoService: AlunoFilhacaoService,
              private empresaService: EmpresaService,
              private modalService: NgbModal, private documentoservice: AlunoDocumentoService,
              private alunoservice: AlunoService, private contactoservice: AlunoContactoService,
              private utilservice: UtilsService) { super(injector);  }


  alunoForm  =  this._formBuilder.group({
    id: [''],
    nome: ['', Validators.required],
    dataAniversario: ['', Validators.required],
    telefone: ['', Validators.required],
    generos: ['', Validators.required],
    email: ['', Validators.required],
    paisId: ['', Validators.required],
    empresasId: ['', Validators.required]

  });

  image1:any;
  imageUrl =  './assets/img/perfil.png'; // '/assets/img/Foto.jpg';
  public file: File;
  bairros: any[] = [];
 // sexo: any[] = [];
  pais: any;
  empresas: any;
  public page = 1;
  public pageSize = 5;

  fileToUpload: File | any = null;
  files: File[] = [];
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

  @Input() public aluno: any;
  @Input() public isReadOnly: boolean = false;
  @Input() public titulo: any  = "Inserir cliente";

  //"strictPropertyInitialization": false
  ngOnInit(): void {
  //  this.paginationFilter['paginationFilter.PageSize'] = this.pageSize;
   // this.loadData();
   this.filtro();
    if (this.isReadOnly) {
      this.loadById(this.aluno);
    }
   // console.log(this.alunoForm.value);

  }

  loadById(aluno: any) {
   /*  const date = moment(this.aluno.DataNasc).format('DD/MM/yyyy');
    const ngbDate: NgbDateStruct = {
      year: parseInt(date.split('/')[2]),
      month: parseInt(date.split('/')[1]),
      day: parseInt(date.split('/')[0]),
    }
    this.alunoForm.get('nome')?.setValue(this.aluno.nome); */

//this.alunoForm.get('DataNasc')?.setValue(ngbDate);
 //   this.alunoForm.get('DataNasc')?.setValue(this.aluno.DataNasc);

const alunoCompleto = {
  id: aluno.id || '',
  generos: aluno.generos || '',
  empresasId: aluno.empresasId || '',
  nome: aluno.nome || '',
  dataAniversario: aluno.dataAniversario || '',
  telefone: aluno.telefone || '',
  email: aluno.email || '',
  paisId: aluno.paisId || ''
};

// Preencher o formulário com os valores completos
this.alunoForm.patchValue(alunoCompleto);



 /*  this.alunoForm.patchValue({
    empresasId: this.aluno.empresasId,
    generos: this.aluno.generos,
    id: this.aluno.id,
    nome: this.nome,
    dataAniversario: this.dataAniversario,
    telefone: this.telefone,
    email: this.email,
    paisId: this.paisId

  }) */

//this.alunoForm.valueChanges.subscribe(value => {console.log(value)})


  }

  onKey(value: string) {
    this.filhacao = this.search2(value);
  }

  search2(value: string) {
    let filter = value.toLowerCase();
     return this.filhacao2.filter((option: any) =>  option.Pai.toLowerCase().includes(filter)  ||  option.Mae.toLowerCase().includes(filter)
    );}

  private getDismissReason(reason: any): string {
    if (reason === ModalDismissReasons.ESC) {
      return 'by pressing ESC';
    } else if (reason === ModalDismissReasons.BACKDROP_CLICK) {
      return 'by clicking on a backdrop';
    } else {
      return `with: ${reason}`;
    }
  }


  onFileChange(event:any) {
    const reader = new FileReader();

    if(event.target.files && event.target.files.length) {
      this.files = event.target.files;
      this.fileToUpload = this.files[0];
      reader.readAsDataURL(this.files[0]);

      reader.onload = () => {

        this.imageUrl = reader.result as string;
         this.alunoForm.patchValue({
          pathPictur: this.fileToUpload.name
        });
      };

    }
  }


  onSubmit() {
/*     if (this.files.length > 0) {
      this.fileToUpload = this.files[0];
      this.submitFileAndCreteEmployee();
    } else { */

       this.showLoadingView();

      this.alunoForm.get('DataNasc')?.setValue(new Date(this.alunoForm.get('DataNasc')?.value).toUTCString());
      this.alunoservice.create(this.alunoForm.value).subscribe(async (response) => {

        await SwalService.notification('Sucesso!', 'Cliente criado com sucesso', 'success', 2000);
        this.activeModal.close('Save click');
      }, async error => {
        console.log(error.message);

        await SwalService.error('Erro', 'Ocorreu um erro ao criar Inquilino Tente novamente');
        this.activeModal.close('Save click');
      });

  }  onUpdate() {

      this.showLoadingView();
     // this.alunoForm.get('DataNasc')?.setValue(new Date(this.alunoForm.get('DataNasc')?.value).toUTCString());
      this.alunoservice.update(this.alunoForm.value).pipe(takeUntil(this.destroySubject)).subscribe(async (response) => {
        await SwalService.notification('Sucesso!', 'Cliente atualizado com sucesso', 'success', 2000);
        this.activeModal.close('Update click');
      }, async error => {
        await SwalService.error('Erro', 'Ocorreu um erro ao atualizar cliente, Tente novamente');
        this.activeModal.close('Update click');
      });

  }


  submitFileAndUpdateEmployee() {
    this.showLoadingView();
    this.utilservice.fileUpload(this.fileToUpload).pipe(takeUntil(this.destroySubject)).subscribe(async response => {
       const fs = response as string;
       fs.replace('"',"");
      this.alunoForm.get('pathPictur')?.setValue(fs);
      this.alunoForm.get('DataNasc')?.setValue(formatDate(this.alunoForm.get('DataNasc')?.value,'yyy-MM-dd','en-Us'));
      this.alunoservice.update(this.alunoForm.value).subscribe(async (response) => {
        await SwalService.notification('Sucesso!', 'Inquilino atualizado com sucesso', 'success', 2000);
        this.activeModal.close('Update click');
      }, async error => {
        await SwalService.error('Erro', 'Ocorreu um erro ao atualizar Inquilino, Tente novamente');
        this.activeModal.close('Update click');
      });
    }, async error => {
      console.log(error);
      await SwalService.error('Erro', 'Ocorreu um erro ao enviar ficheiro para o servidor, Tente novamente');
    });
  }

  submitFileAndCreteEmployee() {
    this.showLoadingView();
    this.utilservice.fileUpload(this.fileToUpload).pipe(takeUntil(this.destroySubject)).subscribe(async response => {
    this.alunoForm.get('pathPictur')?.setValue(response);
    this.alunoForm.get('DataNasc')?.setValue(new Date(this.alunoForm.get('DataNasc')?.value).toUTCString());
    this.alunoservice.create(this.alunoForm.value).subscribe(async (response) => {
        await SwalService.notification('Sucesso!', 'Inquilino Criado com sucesso', 'success', 2000);
        this.activeModal.close('Save click');
      }, async error => {
        await SwalService.error('Erro', 'Ocorreu um erro ao criar Inquilino Tente novamente');
        this.activeModal.close('Save click');
      });
    }, async error => {
      await SwalService.error('Erro', 'Ocorreu um erro ao enviar ficheiro para o servidor, Tente novamente');
    });

  }

  toModel(date: NgbDateStruct | null): string | null {
    return date ? date.year + '-' + date.month + '-' + date.day : null;
  }

  compareFunctionArea(o1: any, o2: any) {
    return (o1.IdArea == o2);
  }

  compareFunctionFunc(o1: any, o2: any) {
    return o1.IdFuncao == o2;
  }

    // begin Implementation of ng-dropZone
    onSelect(event: any) {
      this.files.push(...event.addedFiles);
    }

    onRemove(event: any) {
      this.files.splice(this.files.indexOf(event), 1);
    }
    // End of Dropzone

    loadData() {
     /*  this.utilservice.loadPais({}).pipe(takeUntil(this.destroySubject)).subscribe((response: any) => {
        this.pais = response.data;
      }, (error: any) => {
        console.log('Error on request', error);
      }); */
      this.utilservice.loadPais({}).pipe(takeUntil(this.destroySubject)).subscribe((response: any) => {
        this.pais = response.data;
        this.paginationFilter['paginationFilter.PageNumber'] = response.currentPage;
        this.collectionSize = response.totalCount;
         this.showContentView();
       }, error => {
         console.log('Error a efetuar requisicao', error);
        // this.showLoadingView();
       });

      this.empresaService.loadAll({}).pipe(takeUntil(this.destroySubject)).subscribe((response: any) => {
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

    loadData2() {
    this.showLoadingView();
      this.utilservice.filtroPais(this.paginationFilter).pipe(takeUntil(this.destroySubject)).subscribe((response: any) => {
         this.pais = response.data;
        // this.alunos = response.data;
         this.paginationFilter['paginationFilter.PageNumber'] = response.currentPage;
         this.collectionSize = response.totalCount;
          this.showContentView();
        }, error => {
          console.log('Error a efetuar requisicao', error);
         // this.showLoadingView();
        });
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
