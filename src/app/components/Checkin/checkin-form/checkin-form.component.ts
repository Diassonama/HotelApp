import { Component, Injector, Input, OnInit } from '@angular/core';
import { FormBuilder, Validators } from '@angular/forms';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { Subject } from 'rxjs';
import { debounceTime, takeUntil } from 'rxjs/operators';
import {
  UtilsService,
  ClienteService,
  TipoHospedagemService,
  MotivoViagemService,
  EmpresaService,HospedagemService
} from '@service/index';
import { BasePage } from '@shared/base-page';
import { PaginationFilter, pagamentoRequest, BuscaDiariaRequest } from '@core/models/index';
import Swal, { SweetAlertIcon } from 'sweetalert2';
import { HotelEventsService } from '../../../core/services/hotel-events.service';

@Component({
  selector: 'app-checkin-form',
  templateUrl: './checkin-form.component.html',
  styleUrls: ['./checkin-form.component.scss'],
})
export class CheckinFormComponent extends BasePage implements OnInit {
  [x: string]: any;
  private destroySubject: Subject<void> = new Subject();
  constructor(
    injector: Injector,
    public activeModal: NgbActiveModal,
    private _formBuilder: FormBuilder,
    private motivoViagemService: MotivoViagemService,
    private fb: FormBuilder,
    private tipoHospedagemService: TipoHospedagemService, private hospedagemService: HospedagemService,
    private clienteService: ClienteService, private empresaService: EmpresaService,
    private utilservice: UtilsService,
    private hotelEvents: HotelEventsService
  ) {
    super(injector);
  }

  @Input() public dados: any;
  @Input() public titulo: string = 'Checkin';
  @Input() public isReadOnly: boolean = false;

  CheckinForm = this._formBuilder.group({
    apartamentosId: ['', Validators.required],
    idCliente: ['', Validators.required],
    tipoHospedagensId: ['', Validators.required],
    empresasId: ['', Validators.required],
    motivoViagensId: ['', Validators.required],
    valorDiaria: ['', Validators.required],
    dataAbertura: ['', Validators.required],
    previsaoFechamento: ['', Validators.required],
    quantidadeCrianca: ['0', Validators.required],
    quantidadeHomens: ['1', Validators.required],
    quantidadeMulheres: ['0', Validators.required],
  });


  quarto;
  clientes: any;
  public page = 1;
  public pageSize = 5;
  config: any;
  motivoViagens: any;
  tipoHospedagens: any;
  empresas: any;
  empresaId:any;
  termoBuscaChanged: Subject<string> = new Subject<string>();
  collectionSize = 0;

  paginationFilter: PaginationFilter = {
    'paginationFilter.PageNumber': 1,
    'paginationFilter.PageSize': 5,
    'paginationFilter.SortBy': '',
    'paginationFilter.FieldFilter': '',
    'paginationFilter.SearchTerm': '',
    'paginationFilter.SortDirection': 'asc',
  };



  ngOnInit(): void {
    this.quarto = this.dados.codigo;
    this.apartamentosId = this.dados.Id;
    console.log(this.dados.id);
    this.loadData();
    this.loadById();


    this.CheckinForm.get('idCliente')?.valueChanges.subscribe(
      (idCliente) => {
        this.getClientebyId(idCliente);

     //   this.CheckinForm.get('empresasId')?.disable();
        /* this.clientes.forEach((cliente) => {
          if (cliente.id === idCliente) {
            this.CheckinForm.get('nomeCliente')?.setValue(cliente.nome);
            this.CheckinForm.get('cpfCliente')?.setValue(cliente.cpf);
            this.CheckinForm.get('telefoneCliente')?.setValue(cliente.telefone);
          }
        }); */
      }
    );
    /* if (this.isReadOnly) {
      this.loadById();
    } */
  }

  loadById() {
    this.quarto = this.dados.codigo;
   // this.apartamentosId = this.dados.id;



    this.CheckinForm.patchValue({
      quarto: this.dados.codigo,
      apartamentosId: this.dados.id,
      valorDiaria: this.dados.tipoApartamentos.valorDiariaSingle,
    });
    /*  this.CursoForm.get('IdCurso')?.setValue(this.dados.IdCurso);
    this.CursoForm.get('Curso1')?.setValue(this.dados.Curso1);
    this.CursoForm.get('Coordenador')?.setValue(this.dados.Coordenador); */
  }


  onChangeTipoHospedagem(event: any) {
    console.log(event);
    const tipoHospedagemId = event.value;
    const tipoApartamentoId = this.dados.tipoApartamentosId;
    const numeroDeHospedes = Number(this.CheckinForm.get('quantidadeCrianca')?.value) +
      Number(this.CheckinForm.get('quantidadeHomens')?.value) +
      Number(this.CheckinForm.get('quantidadeMulheres')?.value);


    // Buscar a descrição do tipo de hospedagem selecionado
    const tipoHospedagemSelecionado = this.tipoHospedagens.find((tipo: any) => tipo.id === tipoHospedagemId);
    const tipoHospedagemDescricao = tipoHospedagemSelecionado ? tipoHospedagemSelecionado.descricao : '';

    console.log('Tipo Hospedagem ID:', tipoHospedagemId);
    console.log('Tipo Hospedagem Descrição:', tipoHospedagemDescricao);

    // Validações antes de fazer a requisição
    if (tipoHospedagemId) {
      const requestDiaria: BuscaDiariaRequest = {
        tipoApartamento: tipoApartamentoId,
        numeroDeHospedes: numeroDeHospedes, // Adicionei o campo obrigatório 'dias'
        tipoHospedagem: tipoHospedagemDescricao, // Usar a descrição em vez do ID
        hora: 1
      }

      // Se passou por todas as validações, fazer a requisição
      this.tipoHospedagemService.buscardiaria(requestDiaria).subscribe(
        (response: any) => {
          this.valorDiaria = response.data.valorCalculado;
          this.CheckinForm.get('valorDiaria')?.setValue(this.valorDiaria);
        },
        (error) => {
          console.log('Error on request', error);
          this.showMessage('Erro', 'Erro ao calcular valor da diária', 'error');
        }
      );
    }
  }

  onSubmit() {
    this.showLoadingView();
    this.CheckinForm.get('previsaoFechamento')?.setValue(this.addDays( this.CheckinForm.get('previsaoFechamento')?.value, 1 ));
    this.CheckinForm.get('dataAbertura')?.setValue(this.addDays( this.CheckinForm.get('dataAbertura')?.value, 1 ));
 const numeroDeHospedes = Number(this.CheckinForm.get('quantidadeCrianca')?.value) +
      Number(this.CheckinForm.get('quantidadeHomens')?.value) +
      Number(this.CheckinForm.get('quantidadeMulheres')?.value);



    if (numeroDeHospedes === 0) {
      this.showMessage('Atenção', 'Deve haver pelo menos 1 hóspede (homens + mulheres + crianças)', 'warning');
      return;
    }

    if (numeroDeHospedes > 4) {
      this.showMessage('Atenção', 'O número máximo de hóspedes é 4', 'warning');
      return;
    }
    if (numeroDeHospedes < 1) {
      this.showMessage('Atenção', 'O número mínimo de hóspedes é 1', 'warning');
      return;

    }
    if (this.CheckinForm.get('dataEntrada')?.value === null) {
      this.showMessage('Atenção', 'Selecione uma data de entrada válida', 'warning');
      return;
    }
    if (this.CheckinForm.get('dataSaida')?.value === null) {
      this.showMessage('Atenção', 'Selecione uma data de saída válida', 'warning');
      return;
    }
    if (this.CheckinForm.get('dataEntrada')?.value >= this.CheckinForm.get('dataSaida')?.value) {
      this.showMessage('Atenção', 'A data de entrada não pode ser maior ou igual a data de saída', 'warning');
      return;
    }
   if (this.CheckinForm.get('dataEntrada')?.value < new Date()) {
      this.showMessage('Atenção', 'A data de entrada não pode ser menor que a data atual', 'warning');
      return;
    }


   if (this.CheckinForm.get('dataEntrada')?.value > new Date()) {
      this.showMessage('Atenção', 'A data de entrada não pode ser maior que a data atual', 'warning');
      return;
    }

    if (this.CheckinForm.get('dataSaida')?.value < new Date()) {
      this.showMessage('Atenção', 'A data de saída não pode ser menor que a data atual', 'warning');
      return;
    }
    if (this.CheckinForm.get('numeroDeHospedes')?.value < 1) {
      this.showMessage('Atenção', 'O número mínimo de hóspedes é 1', 'warning');
      return;
    }


    this.hospedagemService.create(this.CheckinForm.value).pipe(takeUntil(this.destroySubject)).subscribe((response: any) => {

    //  this.showMessage('Sucesso',response.error + ' Checkin realizado com sucesso', 'success').then(()=> this.activeModal.close('Update click'));
      const messageType = response.success ? 'success' : 'info';
      const title = response.success ? 'Sucesso' : 'Atenção!';
      if (response.success) {
        this.hotelEvents.emit('CHECKIN', response);
        localStorage.setItem('hotel_apartment_update', JSON.stringify({ type: 'CHECKIN', timestamp: Date.now() }));
        setTimeout(() => localStorage.removeItem('hotel_apartment_update'), 1000);
      }
      this.handleResponse(title, response.message, messageType);
    }, (error: any) => {
      this.showMessage('Erro', 'Ocorreu um erro ao fazer o checkin', 'error').then(()=> this.activeModal.close('Update click'));
    });

  }
  private handleResponse(title: string, message: string, type: SweetAlertIcon): void {
    this.showMessage(title, message, type).then(() => {
      this.closeModal();
    });
  }

  // Método para fechar o modal
  private closeModal(): void {
    this.activeModal.close('Save click');
  }

  onUpdate() {
    this.showLoadingView();
   console.log(this.CheckinForm.value);
      this.hospedagemService.create(this.CheckinForm.value).pipe(takeUntil(this.destroySubject)).subscribe((response: any) => {
        this.showMessage('Sucesso',response.error + ' Checkin realizado com sucesso', 'success').then(()=> this.activeModal.close('Update click'));
      }, (error: any) => {
        this.showMessage('Erro', 'Ocorreu um erro ao fazer o checkin', 'error').then(()=> this.activeModal.close('Update click'));
      });
  }
  /*   applyFilter(filterValue: string) {
    if (this.termoBuscaChanged.observers.length === 0) {
      this.termoBuscaChanged
        .pipe(debounceTime(1000))
        .subscribe((filtrarPor) => {
          this.config.filter = filtrarPor;
          this.filtro();
        });
    }
    this.termoBuscaChanged.next(filterValue);
  } */
  pageChanged(event: any) {
    this.paginationFilter['paginationFilter.PageNumber'] = event;
    this.filtro();
   }
   addDays(date: Date, days: number): Date {
    const result = new Date(date);
    result.setDate(result.getDate() + days);
    return result;
  }

  getClientebyId(Id: any) {
    this.clienteService
      .loadById(Id)
      .pipe(takeUntil(this.destroySubject))
      .subscribe(
        (response: any) => {
          this.empresaId = response.data.empresasId;
            //  this.CheckinForm.patchValue({ empresasId :  response.data.empresasId })
              this.CheckinForm.get('empresasId')?.setValue(response.data.empresasId);
          console.log(response.data);
        },
        (error) => {
          console.log('Error on request', error);
        }
      );
  }
  loadData() {
    this.clienteService
      .filtro(this.paginationFilter)
      .pipe(takeUntil(this.destroySubject))
      .subscribe(
        (response: any) => {
          this.clientes = response.data;
          this.paginationFilter['paginationFilter.PageNumber'] =
            response.currentPage;
          this.collectionSize = response.totalCount;
        },
        (error) => {
          console.log('Error on request', error);
        }
      );
      this.tipoHospedagemService.loadAll({}).pipe(takeUntil(this.destroySubject)).subscribe((response: any) => {
            this.tipoHospedagens = response.data;
          },
          (error) => {
            console.log('Error on request', error);
          }
        );

       this.motivoViagemService.loadAll({}).pipe(takeUntil(this.destroySubject)).subscribe((response: any) => {
          this.motivoViagens = response.data;
        },
        (error) => {
          console.log('Error on request', error);
        }
      );

      this.empresaService.loadAll({}).pipe(takeUntil(this.destroySubject)).subscribe((response: any) => {
        this.empresas = response.data;
      },
      (error) => {
        console.log('Error on request', error);
      }
    );

    /*   this.utilservice.BuscaAnoLectivoActual().pipe(takeUntil(this.destroySubject)).subscribe((response) => {
    this.anolectivoActual = response[0].Descricao;
      }, error => {
        console.log('Error on request', error);
      }); */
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

  filtro() {
    this.paginationFilter['paginationFilter.FieldFilter'] =
      this.paginationFilter['paginationFilter.FieldFilter'] || '';
    this.paginationFilter['paginationFilter.PageSize'] = this.pageSize;
    this.loadData();
  }
  /*   filtro() {
    this.config.filter =
      this.config.filter == null
        ? (this.config.filter = '')
        : this.config.filter;
    this.config.ItemsPerPage = this.pageSize;
    this.fillTurmas();
  } */

  ngOnDestroy() {
    // Unsubscribe from all observables
    this.destroySubject.next();
    this.destroySubject.complete();
  }
}
