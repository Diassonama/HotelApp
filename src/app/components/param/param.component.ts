import {  Component, Injector, Input, OnInit } from '@angular/core';
import { FormBuilder, Validators } from '@angular/forms';
import { NgbActiveModal, NgbDateStruct } from '@ng-bootstrap/ng-bootstrap';
import { UtilsService, ParamService, TaxTableEntryService, TipoReciboService } from '@service/index';
import {BasePage} from '@shared/base-page';
import { TipoMulta, TipoEstabelecimento, TipoFactura,TaxAccountingBasis, TaxExemptionReason, TaxTableEntry,TipoRecibo } from '@core/models/index';
import { Observable, Subject } from 'rxjs';
import { map, takeUntil, takeWhile } from 'rxjs/operators';
import * as moment from 'moment';
import {DateAdapter} from '@angular/material/core';
import {
  MatDateRangeSelectionStrategy,
  DateRange,
  MAT_DATE_RANGE_SELECTION_STRATEGY,
} from '@angular/material/datepicker';



@Component({
  selector: 'app-param',
  templateUrl: './param.component.html',
  styleUrls: ['./param.component.scss']
})
export class ParamComponent extends BasePage implements OnInit {
  [x: string]: any;
  private destroySubject: Subject<void> = new Subject();
  constructor(injector: Injector , public activeModal: NgbActiveModal,
    private _formBuilder: FormBuilder,
    private fb: FormBuilder,
    private TxService: TaxTableEntryService,
    private paramService: ParamService,
    private tipoReciboService: TipoReciboService,
    private utilservice: UtilsService) { super(injector);  }

     ParamForm   =  this._formBuilder.group({
      Id: ['', Validators.required],

   // Vencto: ['', Validators.required],

   // Desconto: ['', Validators.required],

   // Parcela: ['', Validators.required],
  //  PgtoNormal: ['', Validators.required],
   // PgtoPropOutro: ['', Validators.required],
   // TipoMulta: ['', Validators.required],
    TipoRecibo: ['', Validators.required],
    CalcularTaxa:[0],
    CalcularHora:[0],
    Tolerancia:[0],
    Taxa: [''],
    Regime: [''],
    SistemaContabilistico: [''],
    DataInicio: ['', Validators.required],
    DataFim: ['', Validators.required],
    Estabelecimento: ['Global', Validators.required],
    Isencao: [''],

   // AnoLectivo: ['', Validators.required],
   // TaxtableEntry: ['', Validators.required],
    Iva: ['', Validators.required],

    NomeEmpresa: ['', Validators.required],
    Endereco: ['', Validators.required],
    NumContribuinte: ['', Validators.required],
    Telefone: ['', Validators.required],
    email: ['', Validators.required],
    Cidade: [''],
    ContaBancaria: [''],
    LogoCaminho: [''],


    RegistroPorPagina: ['', Validators.required]
    });

    @Input() public data: any;
    @Input() public title: string = 'Registrar';
    @Input() public isReadOnly: boolean = false;

/* tipoMulta: TipoMulta[];
tipoFactura: TipoFactura[];
tipoEstabelecimento: TipoEstabelecimento[]; */

listadetipoRecibo : any;

tipoSistema: any; // Observable<TaxAccountingBasis[]>;
tipoRegime: any; // Observable<TaxExemptionReason[]>;
taxtableEntry: any; // Observable<TaxTableEntry[]>;


reason: any;
multaJuro: any;

  ngOnInit(): void {
      this.loadData()

    /*   this.ParamForm.valueChanges.pipe(
       ).subscribe(res => {
        this.TxService.loadById(res.TaxtableEntry).pipe(takeUntil(this.destroySubject)).subscribe(res => console.log(res));
   this.reason=  this.taxtableEntry.pipe(
        map((dados: TaxTableEntry[]) => dados.filter(v => v.PrimaryKey == res.TaxtableEntry))
        );
      }) */

/*       this.taxtableEntry.subscribe(res => console.log(res[0].TaxExemptionReasons)
      ); */
 }

  loadById() {
    this.ParamForm.get('IdParam')?.setValue(this.data.IdParam);
    this.ParamForm.get('Param1')?.setValue(this.data.Param1);
    this.ParamForm.get('Sigla')?.setValue(this.data.Sigla);
  }

  loadData() {
    this.showLoadingView();
   // this.tipoMulta = this.utilservice.listaTipoMulta();
   // this.tipoFactura = this.utilservice.listaTipoFactura();
   // this.tipoEstabelecimento = this.utilservice.listaTipoEstabelecimento();

   // this.tipoSistema = this.utilservice.listadeTipoSistema();
   // this.tipoRegime = this.utilservice.listadeRegime();

   // this.taxtableEntry = this.utilservice.listadeTaxTableEntry();


  this.utilservice.getTipoRecibo().pipe(takeUntil(this.destroySubject)).subscribe((res: any) => {
    this.listadetipoRecibo = res.data;
    console.log(res);

  });

  this.utilservice.getIva().pipe(takeUntil(this.destroySubject)).subscribe((response: any) => {
    console.log(response.data);
    this.taxtableEntry = response.data;
  });

  this.utilservice.getTipoRegime().pipe(takeUntil(this.destroySubject)).subscribe((response: any) => {
    console.log(response.data);
    this.tipoRegime = response.data;
  });

  this.utilservice.getTipoSistema().pipe(takeUntil(this.destroySubject)).subscribe((response: any) => {
    console.log(response.data);
    this.tipoSistema = response.data;
  });

    this.paramService.loadAll({}).pipe(takeUntil(this.destroySubject)).subscribe((response: any) => {
      console.log(response.data[0]);

    this.multaJuro= response[0];
    this.ParamForm.patchValue( response.data[0]);
   // this.ParamForm.get('AnoLectivo')?.setValue(this.data.Sigla);
   // this.tipoRecibo = response.data[0].tipoRecibo;


const date = moment(response.data[0].dataInicio).format('DD/MM/yyyy');
const ngbDate: NgbDateStruct = {
  year: parseInt(date.split('/')[2]),
  month: parseInt(date.split('/')[1]),
  day: parseInt(date.split('/')[0]),
}

const datefim = moment(response.data[0].dataFim).format('DD/MM/yyyy');
const ngbDatefim: NgbDateStruct = {
  year: parseInt(datefim.split('/')[2]),
  month: parseInt(datefim.split('/')[1]),
  day: parseInt(datefim.split('/')[0]),
}
this.ParamForm.get('DataInicio')?.setValue(ngbDate);
this.ParamForm.get('DataFim')?.setValue(ngbDatefim);

this.ParamForm.get('Id')?.setValue(response.data[0].id);

this.ParamForm.get('RegistroPorPagina')?.setValue(response.data[0].registroPorPagina);
this.ParamForm.get('Iva')?.setValue(response.data[0].iva);
this.ParamForm.get('Taxa')?.setValue(response.data[0].iva);
this.ParamForm.get('Regime')?.setValue(response.data[0].regime);
this.ParamForm.get('SistemaContabilistico')?.setValue(response.data[0].sistemaContabilistico);
this.ParamForm.get('TipoRecibo')?.setValue(response.data[0].tipoRecibo);


this.ParamForm.get('NomeEmpresa')?.setValue(response.data[0].nomeEmpresa);
this.ParamForm.get('Endereco')?.setValue(response.data[0].endereco);
this.ParamForm.get('NumContribuinte')?.setValue(response.data[0].numContribuinte);
this.ParamForm.get('Telefone')?.setValue(response.data[0].telefone);
this.ParamForm.get('Cidade')?.setValue(response.data[0].cidade);
this.ParamForm.get('ContaBancaria')?.setValue(response.data[0].contaBancaria);
this.ParamForm.get('LogoCaminho')?.setValue(response.data[0].logoCaminho);
this.ParamForm.get('Email')?.setValue(response.data[0].email);


      /* this.user = res;
            this.UserForm.patchValue( this.user[0]); */
      this.showContentView();
    }, error => {
      console.log('Error a efetuar requisicao', error);
      // this.showLoadingView();
    });
  }



  onSubmit() {
  this.showLoadingView();

  // Corrigir a conversão das datas
  const dataInicio = this.ParamForm.get('DataInicio')?.value;
  const dataFim = this.ParamForm.get('DataFim')?.value;

  if (dataInicio) {
    // Criar data correta com padding de zeros
    const year = dataInicio.year;
    const month = dataInicio.month.toString().padStart(2, '0');
    const day = dataInicio.day.toString().padStart(2, '0');
    const formattedDate = `${year}-${month}-${day}T00:00:00`;
    this.ParamForm.get('DataInicio')?.setValue(formattedDate);
  }

  if (dataFim) {
    // Criar data correta com padding de zeros
    const year = dataFim.year;
    const month = dataFim.month.toString().padStart(2, '0');
    const day = dataFim.day.toString().padStart(2, '0');
    const formattedDate = `${year}-${month}-${day}T23:59:59`;
    this.ParamForm.get('DataFim')?.setValue(formattedDate);
  }

  this.paramService.update(this.ParamForm.value).pipe(takeUntil(this.destroySubject)).subscribe((response: any) => {
    this.showMessage('Sucesso', 'Param Criado com sucesso', 'success').then(() => this.activeModal.close(this.loadData()));
  }, (error: any) => {
    this.showMessage('Erro', 'Ocorreu um erro ao criar Param Tente novamente', 'error').then(() => this.activeModal.close('Save click'));
  });
}

// Substitua também o método toModel para garantir formato correto
toModel(date: NgbDateStruct | null): string | null {
  if (!date) return null;

  const year = date.year;
  const month = date.month.toString().padStart(2, '0');
  const day = date.day.toString().padStart(2, '0');

  return `${year}-${month}-${day}`;
}
  onUpdate() {
      this.showLoadingView();
      this.paramService.update(this.ParamForm.value).pipe(takeUntil(this.destroySubject)).subscribe((response: any) => {
        this.showMessage('Sucesso', 'Param atualizado com sucesso', 'success').then(()=> this.activeModal.close('Update click'));
      }, (error: any) => {
        this.showMessage('Erro', 'Ocorreu um erro ao atualizado Param, Tente novamente', 'error').then(()=> this.activeModal.close('Update click'));
      });
  }

  ngOnDestroy() {
    // Unsubscribe from all observables
    this.destroySubject.next();
    this.destroySubject.complete();
  }

}
