import { Component, Injector, OnInit } from '@angular/core';
import {
  FormBuilder,
  FormGroup,
  FormArray,
  Validators,
  FormControl,
} from '@angular/forms';
import { Router, ActivatedRoute } from '@angular/router';
import { MatSnackBar } from '@angular/material/snack-bar';
import {
  TipoHospedagemService,
  ClienteService,
  TurmaService,
  EmpresaService,
  ReservaService,
} from '@service/index';
import { PaginationFilter } from '@core/models/index';
import { debounceTime, takeUntil } from 'rxjs/operators';
import { Subject } from 'rxjs';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { BasePage } from '@shared/base-page';

interface Apartamento {
  apartamentosId: number;
  dataEntrada: string;
  dataSaida: string;
  clientesId: number;
  tipoHospedagensId: number;
  // utilizadoresId: string;
  valorDiaria: number;
  total: number;
  reservaConfirmada: boolean;
  reservaNoShow: boolean;
}

interface Reserva {
  reservasId: number;
  npx: number;
  quantidadeQuartos: number;
  empresaId: number;
  apartamentos: Apartamento[];
}

@Component({
  selector: 'app-reserva-form',
  templateUrl: './reserva-form.component.html',
  styleUrls: ['./reserva-form.component.scss'],
})
export class ReservaFormComponent extends BasePage implements OnInit {
  reservaForm: FormGroup;
  isEditMode = false;
  reservaId: number | null = null;
  isLoadingReserva = false; // Flag para controlar carregamento

  termoBuscaChanged: Subject<string> = new Subject<string>();
  termoBuscaChanged2: Subject<string> = new Subject<string>();

  private destroySubject: Subject<void> = new Subject();
  collectionSize = 0;
  collectionSize2 = 0;
  clientes: any;
  public page = 1;
  public pageSize = 5;

  paginationFilter: PaginationFilter = {
    'paginationFilter.PageNumber': 1,
    'paginationFilter.PageSize': 5,
    'paginationFilter.SortBy': '',
    'paginationFilter.FieldFilter': '',
    'paginationFilter.SearchTerm': '',
    'paginationFilter.SortDirection': 'asc',
  };

  paginationFilter2: PaginationFilter = {
    'paginationFilter.PageNumber': 1,
    'paginationFilter.PageSize': 5,
    'paginationFilter.SortBy': '',
    'paginationFilter.FieldFilter': '',
    'paginationFilter.SearchTerm': '',
    'paginationFilter.SortDirection': 'asc',
  };

  apartamentosDisponiveis: any;

  tiposHospedagem: any;
  empresas: any;

  constructor(
    injector: Injector,
    private fb: FormBuilder,
    private router: Router,
    public activeModal: NgbActiveModal,
    private route: ActivatedRoute,
    private empresaService: EmpresaService,
    private reservaService: ReservaService,
    private clienteService: ClienteService,
    private apartamentoService: TurmaService,
    private tipoHospedagemService: TipoHospedagemService,
    private snackBar: MatSnackBar
  ) {
    super(injector);
    this.initializeForm();
  }

  ngOnInit(): void {
    this.loadData();

    // Verificar se é modo de edição
    this.route.params.subscribe((params) => {
      if (params['id']) {
        this.isEditMode = true;
        this.reservaId = +params['id'];
        this.carregarReserva(this.reservaId);
      } else {
        // Só adicionar apartamento padrão se NÃO for modo de edição
        if (this.apartamentosFormArray.length === 0) {
          this.adicionarApartamento();
        }
      }
    });
  }

  applyFilter(filterValue: string) {
    console.log(filterValue);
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

  applyFilterQuarto(filterValue: string) {
    console.log(filterValue);
    if (this.termoBuscaChanged2.observers.length === 0) {
      this.termoBuscaChanged2
        .pipe(debounceTime(1000))
        .subscribe((filtrarPor) => {
          this.paginationFilter2['paginationFilter.FieldFilter'] = filtrarPor;
          //this.filtro();
        });
    }
    this.termoBuscaChanged2.next(filterValue);

    this.paginationFilter2['paginationFilter.PageSize'] = this.pageSize;
    console.log(this.paginationFilter2);
    this.apartamentoService
      .filtro(this.paginationFilter2)
      .pipe(takeUntil(this.destroySubject))
      .subscribe(
        (response: any) => {
          console.log(response.data);
          this.apartamentosDisponiveis = response.data;
          this.paginationFilter2['paginationFilter.PageNumber'] =
            response.currentPage;
          this.collectionSize2 = response.totalCount;
        },
        (error) => {
          console.log('Error on request', error);
        }
      );
  }

  filtro() {
    this.paginationFilter['paginationFilter.FieldFilter'] =
      this.paginationFilter['paginationFilter.FieldFilter'] || '';
    this.paginationFilter['paginationFilter.PageSize'] = this.pageSize;
    this.loadData();
  }

  filtroQuarto() {
    this.paginationFilter2['paginationFilter.FieldFilter'] =
      this.paginationFilter2['paginationFilter.FieldFilter'] || '';
    this.paginationFilter2['paginationFilter.PageSize'] = this.pageSize;

    this.apartamentoService
      .filtro(this.paginationFilter2)
      .pipe(takeUntil(this.destroySubject))
      .subscribe(
        (response: any) => {
          console.log(response.data);
          this.apartamentosDisponiveis = response.data;
          this.paginationFilter2['paginationFilter.PageNumber'] =
            response.currentPage;
          this.collectionSize2 = response.totalCount;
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
          console.log(response.data);
          this.clientes = response.data;
          this.paginationFilter['paginationFilter.PageNumber'] =
            response.currentPage;
          this.collectionSize = response.totalCount;
        },
        (error) => {
          console.log('Error on request', error);
        }
      );

    this.apartamentoService
      .loadAll({})
      .pipe(takeUntil(this.destroySubject))
      .subscribe(
        (response: any) => {
          this.apartamentosDisponiveis = response;
        },
        (error) => {
          console.log('Error on request', error);
        }
      );

    this.tipoHospedagemService.loadAll({}).subscribe((tipos: any) => {
      this.tiposHospedagem = tipos.data;
    });

    this.empresaService.loadAll({}).subscribe((empresas: any) => {
      this.empresas = empresas.data;
    });
  }
  private initializeForm(): void {
    this.reservaForm = this.fb.group({
      reservasId: [0, Validators.required],
      npx: [0],
      quantidadeQuartos: [1, [Validators.required, Validators.min(1)]],
      empresaId: [0, Validators.required],
      apartamentos: this.fb.array([]),
    });

    // Observar mudanças na quantidade de quartos
    this.reservaForm
      .get('quantidadeQuartos')
      ?.valueChanges.subscribe((quantidade) => {
        this.ajustarQuantidadeApartamentos(quantidade);
      });
  }

  get apartamentosFormArray(): FormArray {
    return this.reservaForm.get('apartamentos') as FormArray;
  }

  pageChanged(event: any) {
    this.paginationFilter['paginationFilter.PageNumber'] = event;
    this.filtro();
  }

  pageChanged2(event: any) {
    this.paginationFilter2['paginationFilter.PageNumber'] = event;
    this.filtroQuarto();
  }

  private criarApartamentoFormGroup(): FormGroup {
    const hoje = new Date();
    const amanha = new Date(hoje);
    amanha.setDate(hoje.getDate() + 1);

    return this.fb.group({
      apartamentosId: [null, Validators.required],
      dataEntrada: [hoje.toISOString().split('T')[0], Validators.required],
      dataSaida: [amanha.toISOString().split('T')[0], Validators.required],
      clientesId: [0, Validators.required],
      tipoHospedagensId: [0, Validators.required],
      //  utilizadoresId: ['', Validators.required],
      valorDiaria: [0, [Validators.required, Validators.min(0)]],
      total: [{ value: 0, disabled: true }],
      reservaConfirmada: [true],
      reservaNoShow: [false],
    });
  }

  adicionarApartamento(): void {
    const apartamentoGroup = this.criarApartamentoFormGroup();
    this.apartamentosFormArray.push(apartamentoGroup);

    // Observar mudanças para calcular total
    this.observarMudancasApartamento(apartamentoGroup);

    // Atualizar quantidade de quartos
    this.reservaForm.patchValue({
      quantidadeQuartos: this.apartamentosFormArray.length,
    });
  }

  removerApartamento(index: number): void {
    if (this.apartamentosFormArray.length > 1) {
      this.apartamentosFormArray.removeAt(index);
      this.reservaForm.patchValue({
        quantidadeQuartos: this.apartamentosFormArray.length,
      });
    } else {
      this.snackBar.open(
        'Deve haver pelo menos um apartamento na reserva',
        'Fechar',
        {
          duration: 3000,
        }
      );
    }
  }

  private ajustarQuantidadeApartamentos(quantidade: number): void {
    // Não ajustar durante o carregamento da reserva
    if (this.isLoadingReserva) {
      return;
    }

    const atual = this.apartamentosFormArray.length;

    if (quantidade > atual) {
      // Adicionar apartamentos
      for (let i = atual; i < quantidade; i++) {
        const apartamentoGroup = this.criarApartamentoFormGroup();
        this.apartamentosFormArray.push(apartamentoGroup);
        this.observarMudancasApartamento(apartamentoGroup);
      }
    } else if (quantidade < atual) {
      // Remover apartamentos
      for (let i = atual - 1; i >= quantidade; i--) {
        this.apartamentosFormArray.removeAt(i);
      }
    }
  }

  private observarMudancasApartamento(apartamentoGroup: FormGroup): void {
    // Observar mudanças em dataEntrada, dataSaida e valorDiaria para calcular total
    apartamentoGroup.get('dataEntrada')?.valueChanges.subscribe(() => {
      this.calcularTotalApartamento(apartamentoGroup);
    });

    apartamentoGroup.get('dataSaida')?.valueChanges.subscribe(() => {
      this.calcularTotalApartamento(apartamentoGroup);
    });

    apartamentoGroup.get('valorDiaria')?.valueChanges.subscribe(() => {
      this.calcularTotalApartamento(apartamentoGroup);
    });
  }

  private calcularTotalApartamento(apartamentoGroup: FormGroup): void {
    const dataEntrada = apartamentoGroup.get('dataEntrada')?.value;
    const dataSaida = apartamentoGroup.get('dataSaida')?.value;
    const valorDiaria = apartamentoGroup.get('valorDiaria')?.value || 0;

    if (dataEntrada && dataSaida && valorDiaria > 0) {
      const entrada = new Date(dataEntrada);
      const saida = new Date(dataSaida);
      const diasEstadia = Math.max(
        1,
        Math.ceil((saida.getTime() - entrada.getTime()) / (1000 * 60 * 60 * 24))
      );
      const total = diasEstadia * valorDiaria;

      apartamentoGroup.get('total')?.setValue(total);
    }
  }

  calcularTotalGeral(): number {
    return this.apartamentosFormArray.controls.reduce((total, apartamento) => {
      return total + (apartamento.get('total')?.value || 0);
    }, 0);
  }

  private carregarReserva(id: number): void {
    console.log('Carregando reserva com ID:', id);

    // Ativar flag de carregamento
    this.isLoadingReserva = true;

    // Carregar dados necessários apenas uma vez
    this.loadData();

    this.reservaService
      .loadById(id)
      .pipe(takeUntil(this.destroySubject))
      .subscribe(
        (response: any) => {
          console.log('Response completo da API:', response);
          console.log('Dados da reserva recebidos:', response.data);

          if (response.success && response.data) {
            // Preencher o formulário com os dados da reserva
            this.preencherFormulario(response.data);
          } else {
            console.error('Erro: Resposta da API não contém dados válidos');
            this.showMessage(
              'Erro',
              'Dados da reserva não encontrados',
              'error'
            );
          }

          // Desativar flag de carregamento após processamento
          this.isLoadingReserva = false;
        },
        (error: any) => {
          console.error('Erro ao carregar reserva:', error);
          this.showMessage(
            'Erro',
            'Ocorreu um erro ao carregar a reserva. Tente novamente',
            'error'
          );
          // Desativar flag de carregamento também em caso de erro
          this.isLoadingReserva = false;
        }
      );
  }

  private preencherFormulario(reserva: any): void {
    // Limpar apartamentos existentes
    console.log('Preenchendo formulário com dados da reserva:', reserva);

    while (this.apartamentosFormArray.length) {
      this.apartamentosFormArray.removeAt(0);
    }

    // Preencher dados gerais da reserva
    this.reservaForm.patchValue({
      reservasId: reserva.id || 0,
      npx: reserva.npx || 0,
      quantidadeQuartos: reserva.quantidadeQuartos || 1,
      empresaId: reserva.empresaId || 0,
    });

    // Verificar se existem apartamentos reservados
    if (
      reserva.apartamentosReservados &&
      Array.isArray(reserva.apartamentosReservados) &&
      reserva.apartamentosReservados.length > 0
    ) {
      reserva.apartamentosReservados.forEach((apartamentoReservado: any) => {
        console.log('Processando apartamento reservado:', apartamentoReservado);
        console.log(
          'apartamentosId do backend:',
          apartamentoReservado.apartamentosId
        );
        console.log(
          'Tipo do apartamentosId:',
          typeof apartamentoReservado.apartamentosId
        );

        const apartamentoGroup = this.criarApartamentoFormGroup();

        // Mapear os dados do JSON para o formulário
        // Converter apartamentosId para number para garantir consistência de tipos
        const apartamentosId = apartamentoReservado.apartamentosId
          ? parseInt(apartamentoReservado.apartamentosId.toString())
          : null;
        console.log('apartamentosId convertido:', apartamentosId);
        console.log(
          'apartamentosId no formulário:',
          apartamentoReservado.apartamentosId
        );
        apartamentoGroup.patchValue({
          apartamentosId: apartamentosId,
          dataEntrada: apartamentoReservado.dataEntrada
            ? new Date(apartamentoReservado.dataEntrada)
                .toISOString()
                .split('T')[0]
            : new Date().toISOString().split('T')[0],
          dataSaida: apartamentoReservado.dataSaida
            ? new Date(apartamentoReservado.dataSaida)
                .toISOString()
                .split('T')[0]
            : new Date().toISOString().split('T')[0],
          clientesId: apartamentoReservado.clientesId || 0,
          tipoHospedagensId: apartamentoReservado.tipoHospedagensId || 0,
          valorDiaria: apartamentoReservado.valorDiaria || 0,
          total: apartamentoReservado.total || 0,
          reservaConfirmada:
            apartamentoReservado.reservaConfirmada !== undefined
              ? apartamentoReservado.reservaConfirmada
              : true,
          reservaNoShow:
            apartamentoReservado.reservaNoShow !== undefined
              ? apartamentoReservado.reservaNoShow
              : false,
        });

        this.apartamentosFormArray.push(apartamentoGroup);
        this.observarMudancasApartamento(apartamentoGroup);

        console.log(
          'Apartamento adicionado ao formulário:',
          apartamentoGroup.value
        );
        console.log(
          'apartamentosId no formulário:',
          apartamentoGroup.get('apartamentosId')?.value
        );
      });
    } else {
      console.log(
        'Nenhum apartamento reservado encontrado, adicionando apartamento padrão'
      );
      // Se não há apartamentos reservados, adicionar um padrão apenas se não estiver em modo de edição
      if (!this.isEditMode) {
        this.adicionarApartamento();
      }
    }

    // Atualizar a quantidade de quartos baseada nos apartamentos carregados
    this.reservaForm.patchValue({
      quantidadeQuartos: this.apartamentosFormArray.length,
    });

    console.log(
      'Formulário preenchido com sucesso. Total de apartamentos:',
      this.apartamentosFormArray.length
    );
  }

  onSubmit(): void {
    if (this.reservaForm.valid) {
      const formData = this.prepararDadosParaEnvio();

      if (this.isEditMode) {
        this.atualizarReserva(formData);
      } else {
        this.criarReserva(formData);
      }
    } else {
      this.marcarCamposComErro();
      this.snackBar.open(
        'Por favor, preencha todos os campos obrigatórios',
        'Fechar',
        {
          duration: 3000,
        }
      );
    }
  }

  private prepararDadosParaEnvio(): any {
    const formValue = this.reservaForm.value;

    // Mapear apartamentos para apartamentosReservados conforme esperado pelo backend
    const apartamentosReservados = this.apartamentosFormArray.controls.map((control) => {
      const apartamentoValue = control.value;

      // Validar se todos os campos obrigatórios estão preenchidos
      if (!apartamentoValue.apartamentosId || apartamentoValue.apartamentosId === 0) {
        console.warn('apartamentosId está vazio ou zero:', apartamentoValue.apartamentosId);
      }
      if (!apartamentoValue.clientesId || apartamentoValue.clientesId === 0) {
        console.warn('clientesId está vazio ou zero:', apartamentoValue.clientesId);
      }

      return {
        apartamentosId: apartamentoValue.apartamentosId || null,        // 1º - Backend espera "apartamentosId"
        dataEntrada: apartamentoValue.dataEntrada,                      // 2º - Backend espera "dataEntrada"
        dataSaida: apartamentoValue.dataSaida,                          // 3º - Backend espera "dataSaida"
        clientesId: apartamentoValue.clientesId || null,                // 4º - Backend espera "clientesId"
        tipoHospedagensId: apartamentoValue.tipoHospedagensId || null,   // 5º - Backend espera "tipoHospedagensId"
        valorDiaria: apartamentoValue.valorDiaria || 0,                 // 6º - Backend espera "valorDiaria"
        total: control.get('total')?.value || 0,                        // 7º - Backend espera "total"
        reservaConfirmada: apartamentoValue.reservaConfirmada ?? true,  // 8º - Backend espera "reservaConfirmada"
        reservaNoShow: apartamentoValue.reservaNoShow ?? false          // 9º - Backend espera "reservaNoShow"
      };
    });

    console.log('Dados preparados para envio (apartamentosReservados):', apartamentosReservados);

    const dadosCompletos = {
      npx: formValue.npx,                             // Backend espera "npx" primeiro
      quantidadeQuartos: formValue.quantidadeQuartos, // Backend espera "quantidadeQuartos" segundo
      empresaId: formValue.empresaId,                 // Backend espera "empresaId" terceiro
      apartamentosReservados: apartamentosReservados, // Backend espera "apartamentosReservados" quarto
      id: formValue.reservasId                        // Backend espera "id" por último
    };

    console.log('OBJETO COMPLETO sendo enviado para o backend:', dadosCompletos);

    return dadosCompletos;
  }

  private criarReserva(reserva: any): void {
    // Simular criação - substitua por chamada de API real
    console.log('Criando reserva:', reserva);
    /*  this.snackBar.open('Reserva criada com sucesso!', 'Fechar', {
      duration: 3000
    }); */
    this.reservaService
      .create(reserva)
      .pipe(takeUntil(this.destroySubject))
      .subscribe(
        (response: any) => {
          this.showMessage(
            'Sucesso',
            'Apartamento criado com sucesso',
            'success'
          ).then(() => this.activeModal.close('Save click'));
        },
        (error: any) => {
          this.showMessage(
            'Erro',
            'Ocorreu um erro ao criar apartamento Tente novamente',
            'error'
          ).then(() => this.activeModal.close('Save click'));
          this.router.navigate(['/Reservas/lista']); 
        }
      );

    // this.router.navigate(['/Reservas/ista']);
  }

  private atualizarReserva(reserva: any): void {
    console.log('===== INÍCIO ATUALIZAÇÃO RESERVA =====');
    console.log('Objeto completo sendo enviado:', reserva);
    console.log('Tipo do objeto:', typeof reserva);
    console.log('JSON stringified:', JSON.stringify(reserva, null, 2));
    console.log('=======================================');

    this.reservaService
      .update(reserva)
      .pipe(takeUntil(this.destroySubject))
      .subscribe(
        (response: any) => {
          console.log('Resposta de sucesso da API:', response);
          this.showMessage(
            'Sucesso',
            'Reserva atualizada com sucesso',
            'success'
          ).then(() => {
            this.activeModal.close('Update click');
            this.router.navigate(['/Reservas/lista']); // Mover para dentro do then()
          });
        },
        (error: any) => {
          console.error('Erro detalhado da API:', error);
          console.error('Status do erro:', error.status);
          console.error('Mensagem do erro:', error.message);
          console.error('Resposta do servidor:', error.error);
          this.showMessage(
            'Erro',
            `Erro ao atualizar reserva: ${error.error?.message || error.message || 'Erro desconhecido'}`,
            'error'
          ).then(() => this.activeModal.close('Update click'));
        }
      );
  }

  private marcarCamposComErro(): void {
    Object.keys(this.reservaForm.controls).forEach((key) => {
      const control = this.reservaForm.get(key);
      if (control?.invalid) {
        control.markAsTouched();
      }
    });

    this.apartamentosFormArray.controls.forEach((apartamento) => {
      Object.keys(apartamento.value).forEach((key) => {
        const control = apartamento.get(key);
        if (control?.invalid) {
          control.markAsTouched();
        }
      });
    });
  }

  cancelar(): void {
    this.router.navigate(['/reservas']);
  }
  ngOnDestroy() {
    // Unsubscribe from all observables
    this.destroySubject.next();
    this.destroySubject.complete();
  }
}
