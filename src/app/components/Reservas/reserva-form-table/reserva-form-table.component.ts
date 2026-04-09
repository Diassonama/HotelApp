import { Component, Injector, OnInit, ChangeDetectorRef } from '@angular/core';
import {
  FormBuilder,
  FormGroup,
  Validators,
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

interface ApartamentoTable {
  apartamentosId: number | null;
  dataEntrada: string;
  dataSaida: string;
  clientesId: number | null;
  tipoHospedagensId: number | null;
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
  apartamentos: ApartamentoTable[];
}

@Component({
  selector: 'app-reserva-form-table',
  templateUrl: './reserva-form-table.component.html',
  styleUrls: ['./reserva-form-table.component.scss'],
})
export class ReservaFormTableComponent extends BasePage implements OnInit {
  reservaForm: FormGroup;
  isEditMode = false;
  reservaId: number | null = null;
  isLoadingReserva = false;

  // Controle de validação visual
  showValidationErrors = false;
  formSubmitted = false;

  // Array de apartamentos para exibir na tabela
  apartamentosData: ApartamentoTable[] = [];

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

  // Colunas da tabela
  displayedColumns: string[] = [
    'apartamento',
    'dataEntrada',
    'dataSaida',
    'cliente',
    'tipoHospedagem',
    'valorDiaria',
    'total',
    'confirmada',
    'noShow',
    'actions'
  ];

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
    private snackBar: MatSnackBar,
    private cdr: ChangeDetectorRef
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
        // Adicionar um apartamento padrão se não for modo de edição
        this.adicionarApartamento();
      }
    });
  }

  private getApartamentoSelecionado(apartamentoId: number): any {
    if (!this.apartamentosDisponiveis || !apartamentoId) {
      console.log('apartamentosDisponiveis ou apartamentoId não disponível');
      console.log('apartamentosDisponiveis:', this.apartamentosDisponiveis);
      console.log('apartamentoId:', apartamentoId);
      return null;
    }

    console.log('Procurando apartamento com ID:', apartamentoId);
    console.log('Estrutura completa dos apartamentosDisponiveis:', this.apartamentosDisponiveis);
    console.log('Tipo dos apartamentosDisponiveis:', typeof this.apartamentosDisponiveis);
    console.log('É array?', Array.isArray(this.apartamentosDisponiveis));

    let apartamento: any = null;

    // Buscar diretamente se for array
    if (Array.isArray(this.apartamentosDisponiveis)) {
      console.log('Buscando em array direto com', this.apartamentosDisponiveis.length, 'elementos');

      // Debug detalhado: mostrar os primeiros elementos e seus IDs
      console.log('Primeiros 3 elementos do array:', this.apartamentosDisponiveis.slice(0, 3).map(apt => ({
        id: apt.id,
        tipoId: typeof apt.id,
        codigo: apt.codigo
      })));

      console.log('ID procurado:', apartamentoId, 'Tipo:', typeof apartamentoId);

      // Tentar busca com conversão de tipos
      apartamento = this.apartamentosDisponiveis.find((apt: any) => {
        const match = apt.id == apartamentoId; // Usar == para conversão automática
        if (match) {
          console.log('Match encontrado:', apt.id, '==', apartamentoId);
        }
        return match;
      });

      console.log('Busca em array direto - Resultado:', apartamento);
    }

    // Buscar na propriedade data se existir
    if (!apartamento && this.apartamentosDisponiveis.data && Array.isArray(this.apartamentosDisponiveis.data)) {
      console.log('Buscando em data com', this.apartamentosDisponiveis.data.length, 'elementos');

      // Debug detalhado para propriedade data
      console.log('Primeiros 3 elementos de data:', this.apartamentosDisponiveis.data.slice(0, 3).map(apt => ({
        id: apt.id,
        tipoId: typeof apt.id,
        codigo: apt.codigo
      })));

      apartamento = this.apartamentosDisponiveis.data.find((apt: any) => {
        const match = apt.id == apartamentoId; // Usar == para conversão automática
        if (match) {
          console.log('Match encontrado em data:', apt.id, '==', apartamentoId);
        }
        return match;
      });

      console.log('Busca em data - Resultado:', apartamento);
    }

    // Buscar em outras possíveis propriedades
    if (!apartamento) {
      console.log('Tentando outras propriedades...');
      const possiveisPropriedades = ['items', 'result', 'results', 'list', 'apartamentos'];

      for (const prop of possiveisPropriedades) {
        if (this.apartamentosDisponiveis[prop] && Array.isArray(this.apartamentosDisponiveis[prop])) {
          console.log(`Tentando buscar em propriedade '${prop}' com ${this.apartamentosDisponiveis[prop].length} elementos`);
          apartamento = this.apartamentosDisponiveis[prop].find((apt: any) => apt.id === apartamentoId);
          if (apartamento) {
            console.log(`Apartamento encontrado em '${prop}':`, apartamento);
            break;
          }
        }
      }
    }

    if (apartamento) {
      console.log('✅ Apartamento encontrado:', {
        id: apartamento.id,
        codigo: apartamento.codigo,
        situacao: apartamento.situacao,
        tipoApartamento: apartamento.tipoApartamentos?.descricao
      });
    } else {
      console.log('❌ Apartamento não encontrado com ID:', apartamentoId);

      // Debug detalhado: mostrar IDs disponíveis com tipos
      if (Array.isArray(this.apartamentosDisponiveis)) {
        const idsDisponiveis = this.apartamentosDisponiveis.map((apt: any) => ({
          id: apt.id,
          tipo: typeof apt.id,
          codigo: apt.codigo
        }));
        console.log('IDs disponíveis (array direto):', idsDisponiveis);

        // Teste de comparação direta
        const testeMatch = this.apartamentosDisponiveis.find((apt: any) => {
          console.log(`Comparando: ${apt.id} (${typeof apt.id}) === ${apartamentoId} (${typeof apartamentoId}) = ${apt.id === apartamentoId}`);
          console.log(`Comparando com ==: ${apt.id} == ${apartamentoId} = ${apt.id == apartamentoId}`);
          return apt.id == apartamentoId;
        });
        console.log('Resultado do teste de comparação:', testeMatch);

      } else if (this.apartamentosDisponiveis.data && Array.isArray(this.apartamentosDisponiveis.data)) {
        const idsDisponiveis = this.apartamentosDisponiveis.data.map((apt: any) => ({
          id: apt.id,
          tipo: typeof apt.id,
          codigo: apt.codigo
        }));
        console.log('IDs disponíveis (em data):', idsDisponiveis);
      }
    }

    return apartamento || null;
  }

  // Método público para obter informações do apartamento selecionado por ID
  public obterDadosApartamentoSelecionado(apartamentoId: number): any {
    return this.getApartamentoSelecionado(apartamentoId);
  }

  // Método simples para testar se a função está funcionando
  public testarFuncaoApartamento(): void {
    console.log('Teste da função - Estado atual dos apartamentos:');
    console.log('apartamentosData:', this.apartamentosData);
    console.log('apartamentosDisponiveis:', this.apartamentosDisponiveis);

    this.apartamentosData.forEach((apt, index) => {
      if (apt.apartamentosId) {
        const dadosApartamento = this.obterDadosApartamentoSelecionado(apt.apartamentosId);
        console.log(`Apartamento ${index + 1}:`, dadosApartamento);
      }
    });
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

  applyFilterQuarto(filterValue: string) {
    if (this.termoBuscaChanged2.observers.length === 0) {
      this.termoBuscaChanged2
        .pipe(debounceTime(1000))
        .subscribe((filtrarPor) => {
          this.paginationFilter2['paginationFilter.FieldFilter'] = filtrarPor;
        });
    }
    this.termoBuscaChanged2.next(filterValue);

    this.paginationFilter2['paginationFilter.PageSize'] = this.pageSize;
    this.apartamentoService
      .filtro(this.paginationFilter2)
      .pipe(takeUntil(this.destroySubject))
      .subscribe(
        (response: any) => {
          this.apartamentosDisponiveis = response.data;
          this.paginationFilter2['paginationFilter.PageNumber'] =
            response.currentPage;
          this.collectionSize2 = response.totalCount;
        },
        (error) => {
          console.error('Error on request', error);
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
          this.apartamentosDisponiveis = response.data;
          this.paginationFilter2['paginationFilter.PageNumber'] =
            response.currentPage;
          this.collectionSize2 = response.totalCount;
        },
        (error) => {
          console.error('Error on request', error);
        }
      );
  }

  loadData() {
    console.log('Iniciando carregamento de dados...');

    // Carregar clientes
    this.clienteService
      .loadAll({})
      .pipe(takeUntil(this.destroySubject))
      .subscribe(
        (response: any) => {
          console.log('Resposta do serviço de clientes:', response);
          // Verificar se a resposta tem a estrutura esperada
          if (response && Array.isArray(response)) {
            this.clientes = response;
          } else if (response && response.data && Array.isArray(response.data)) {
            this.clientes = response.data;
            this.paginationFilter['paginationFilter.PageNumber'] = response.currentPage || 1;
            this.collectionSize = response.totalCount || 0;
          } else {
            console.warn('Estrutura inesperada na resposta de clientes:', response);
            this.clientes = [];
          }
          console.log('Clientes carregados:', this.clientes?.length || 0, 'itens');
        },
        (error) => {
          console.error('Erro ao carregar clientes:', error);
          this.clientes = [];
        }
      );

    // Carregar apartamentos
    this.apartamentoService
      .loadAll({})
      .pipe(takeUntil(this.destroySubject))
      .subscribe(
        (response: any) => {
          console.log('Resposta do serviço de apartamentos:', response);
          // Verificar se a resposta tem a estrutura esperada
          if (response && Array.isArray(response)) {
            this.apartamentosDisponiveis = response;
          } else if (response && response.data && Array.isArray(response.data)) {
            this.apartamentosDisponiveis = response.data;
          } else {
            console.warn('Estrutura inesperada na resposta de apartamentos:', response);
            this.apartamentosDisponiveis = [];
          }
          console.log('Apartamentos carregados:', this.apartamentosDisponiveis?.length || 0, 'itens');
        },
        (error) => {
          console.error('Erro ao carregar apartamentos:', error);
          this.apartamentosDisponiveis = [];
        }
      );

    // Carregar tipos de hospedagem
    this.tipoHospedagemService
      .loadAll({})
      .pipe(takeUntil(this.destroySubject))
      .subscribe(
        (tipos: any) => {
          console.log('Resposta do serviço de tipos de hospedagem:', tipos);
          if (tipos && Array.isArray(tipos)) {
            this.tiposHospedagem = tipos;
          } else if (tipos && tipos.data && Array.isArray(tipos.data)) {
            this.tiposHospedagem = tipos.data;
          } else {
            console.warn('Estrutura inesperada na resposta de tipos de hospedagem:', tipos);
            this.tiposHospedagem = [];
          }
          console.log('Tipos de hospedagem carregados:', this.tiposHospedagem?.length || 0, 'itens');
        },
        (error) => {
          console.error('Erro ao carregar tipos de hospedagem:', error);
          this.tiposHospedagem = [];
        }
      );

    // Carregar empresas
    this.empresaService
      .loadAll({})
      .pipe(takeUntil(this.destroySubject))
      .subscribe(
        (empresas: any) => {
          console.log('Resposta do serviço de empresas:', empresas);
          if (empresas && Array.isArray(empresas)) {
            this.empresas = empresas;
          } else if (empresas && empresas.data && Array.isArray(empresas.data)) {
            this.empresas = empresas.data;
          } else {
            console.warn('Estrutura inesperada na resposta de empresas:', empresas);
            this.empresas = [];
          }
          console.log('Empresas carregadas:', this.empresas?.length || 0, 'itens');
        },
        (error) => {
          console.error('Erro ao carregar empresas:', error);
          this.empresas = [];
        }
      );
  }

  private initializeForm(): void {
    this.reservaForm = this.fb.group({
      reservasId: [0, Validators.required],
      npx: [1],
      quantidadeQuartos: [1, [Validators.required, Validators.min(1)]],
      empresaId: [0, [Validators.required, this.empresaValidator]],
    });

    // Observar mudanças na quantidade de quartos
    this.reservaForm
      .get('quantidadeQuartos')
      ?.valueChanges.subscribe((quantidade) => {
        this.ajustarQuantidadeApartamentos(quantidade);
      });
  }

  // Validador customizado para empresa
  private empresaValidator(control: any) {
    const value = control.value;
    if (!value || value === 0 || value === '0') {
      return { empresaObrigatoria: true };
    }
    return null;
  }

  pageChanged(event: any) {
    this.paginationFilter['paginationFilter.PageNumber'] = event;
    this.filtro();
  }

  pageChanged2(event: any) {
    this.paginationFilter2['paginationFilter.PageNumber'] = event;
    this.filtroQuarto();
  }

  private criarApartamentoPadrao(): ApartamentoTable {
    const hoje = new Date();
    const amanha = new Date(hoje);
    amanha.setDate(hoje.getDate() + 1);

    return {
      apartamentosId: null,
      dataEntrada: this.getLocalDateString(hoje),
      dataSaida: this.getLocalDateString(amanha),
      clientesId: null,
      tipoHospedagensId: 1,
      valorDiaria: 0,
      total: 0,
      reservaConfirmada: true,
      reservaNoShow: false,
    };
  }

  adicionarApartamento(): void {
    this.limparValidacoes(); // Limpar validações ao adicionar apartamento
    const novoApartamento = this.criarApartamentoPadrao();
    this.apartamentosData.push(novoApartamento);

    // Atualizar quantidade de quartos no formulário
    this.reservaForm.patchValue({
      quantidadeQuartos: this.apartamentosData.length,
    });
  }

  removerApartamento(index: number): void {
    if (this.apartamentosData.length > 1) {
      this.apartamentosData.splice(index, 1);
      this.reservaForm.patchValue({
        quantidadeQuartos: this.apartamentosData.length,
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
    if (this.isLoadingReserva) {
      return;
    }

    const atual = this.apartamentosData.length;

    if (quantidade > atual) {
      // Adicionar apartamentos
      for (let i = atual; i < quantidade; i++) {
        this.adicionarApartamento();
      }
    } else if (quantidade < atual) {
      // Remover apartamentos
      this.apartamentosData.splice(quantidade);
    }
  }

  onApartamentoChange(apartamento: ApartamentoTable): void {
    console.log('Mudança no apartamento detectada!');

    // Obter detalhes do apartamento selecionado
    if (apartamento.apartamentosId) {
      const apartamentoSelecionado = this.getApartamentoSelecionado(apartamento.apartamentosId);

      if (apartamentoSelecionado) {
        console.log('Apartamento selecionado:', apartamentoSelecionado);

        // Atualizar valor da diária automaticamente
        if (apartamentoSelecionado.tipoApartamentos && apartamentoSelecionado.tipoApartamentos.valorDiariaSingle) {
          apartamento.valorDiaria = apartamentoSelecionado.tipoApartamentos.valorDiariaSingle;
          console.log('Valor da diária atualizado automaticamente:', apartamento.valorDiaria);
        }

        console.log('Dados do apartamento:', {
          id: apartamentoSelecionado.id,
          codigo: apartamentoSelecionado.codigo,
          nome: apartamentoSelecionado.nome || apartamentoSelecionado.descricao,
          tipo: apartamentoSelecionado.tipoApartamentos?.descricao,
          valorDiaria: apartamentoSelecionado.tipoApartamentos?.valorDiariaSingle
        });

        // Retornar valor do apartamento selecionado
        return apartamentoSelecionado;
      } else {
        console.log('Apartamento não encontrado na lista de disponíveis');
      }
    } else {
      console.log('Nenhum apartamento selecionado (apartamentosId é null)');
      // Limpar valor da diária quando não há apartamento selecionado
      apartamento.valorDiaria = 0;
    }

    this.calcularTotalApartamento(apartamento);
  }

  onDataChange(apartamento: ApartamentoTable): void {
    this.calcularTotalApartamento(apartamento);
  }

  onValorDiariaChange(apartamento: ApartamentoTable): void {
    this.calcularTotalApartamento(apartamento);
  }

  private calcularTotalApartamento(apartamento: ApartamentoTable): void {
    if (apartamento.dataEntrada && apartamento.dataSaida && apartamento.valorDiaria > 0) {
      // Criar datas locais para evitar problemas de fuso horário
      const entrada = new Date(apartamento.dataEntrada + 'T00:00:00');
      const saida = new Date(apartamento.dataSaida + 'T00:00:00');

      // Calcular diferença em dias de forma mais precisa
      const diffTime = saida.getTime() - entrada.getTime();
      const diasEstadia = Math.max(1, Math.ceil(diffTime / (1000 * 60 * 60 * 24)));

      apartamento.total = diasEstadia * apartamento.valorDiaria;
    } else {
      apartamento.total = 0;
    }
  }

  calcularTotalGeral(): number {
    return this.apartamentosData.reduce((total, apartamento) => {
      return total + (apartamento.total || 0);
    }, 0);
  }

  private carregarReserva(id: number): void {
    this.isLoadingReserva = true;
    this.loadData();

    this.reservaService
      .loadById(id)
      .pipe(takeUntil(this.destroySubject))
      .subscribe(
        (response: any) => {
          if (response.success && response.data) {
            this.preencherFormulario(response.data);
          } else {
            this.showMessage(
              'Erro',
              'Dados da reserva não encontrados',
              'error'
            );
          }
          this.isLoadingReserva = false;
        },
        (error: any) => {
          this.showMessage(
            'Erro',
            'Ocorreu um erro ao carregar a reserva. Tente novamente',
            'error'
          );
          this.isLoadingReserva = false;
        }
      );
  }

  private preencherFormulario(reserva: any): void {
    // Limpar apartamentos existentes
    this.apartamentosData = [];
    console.log('Preenchendo formulário com reserva:', reserva);

    // Preencher dados gerais da reserva
    this.reservaForm.patchValue({
      reservasId: reserva.id || 0,
      npx: reserva.npx || 0,
      quantidadeQuartos: reserva.quantidadeQuartos || 1,
      empresaId: reserva.empresaId ? parseInt(reserva.empresaId.toString()) : 0,
    });

    console.log('Dados do formulário após patchValue:', this.reservaForm.value);
    console.log('EmpresaId extraído:', reserva.empresaId);
    console.log('Empresas disponíveis:', this.empresas);

    // Aguardar um pouco para garantir que os dados dos selects estejam carregados
    setTimeout(() => {
      // Verificar se existem apartamentos reservados
      if (
        reserva.apartamentosReservados &&
        Array.isArray(reserva.apartamentosReservados) &&
        reserva.apartamentosReservados.length > 0
      ) {
        reserva.apartamentosReservados.forEach((apartamentoReservado: any) => {
          console.log('Apartamento reservado do backend:', apartamentoReservado);

          const apartamentosId = apartamentoReservado.apartamentosId
            ? parseInt(apartamentoReservado.apartamentosId.toString())
            : null;

          console.log('apartamentosId extraído:', apartamentosId);
          console.log('apartamentosDisponiveis atual:', this.apartamentosDisponiveis);

          const apartamentoData: ApartamentoTable = {
            apartamentosId: apartamentosId,
            dataEntrada: apartamentoReservado.dataEntrada
              ? this.formatDateForInput(apartamentoReservado.dataEntrada)
              : this.formatDateForInput(new Date()),
            dataSaida: apartamentoReservado.dataSaida
              ? this.formatDateForInput(apartamentoReservado.dataSaida)
              : this.formatDateForInput(new Date()),
            clientesId: apartamentoReservado.clientesId
              ? parseInt(apartamentoReservado.clientesId.toString())
              : null,
            tipoHospedagensId: apartamentoReservado.tipoHospedagensId
              ? parseInt(apartamentoReservado.tipoHospedagensId.toString())
              : null,
            valorDiaria: apartamentoReservado.valorDiaria || 0,
            total: apartamentoReservado.total || 0,
            reservaConfirmada: apartamentoReservado.reservaConfirmada ?? true,
            reservaNoShow: apartamentoReservado.reservaNoShow ?? false,
          };

          console.log('Apartamento carregado para tabela:', apartamentoData);
          this.apartamentosData.push(apartamentoData);
        });
      } else {
        // Se não há apartamentos reservados, adicionar um padrão
        if (!this.isEditMode) {
          this.adicionarApartamento();
        }
      }

      // Atualizar a quantidade de quartos baseada nos apartamentos carregados
      this.reservaForm.patchValue({
        quantidadeQuartos: this.apartamentosData.length,
      });

      // Garantir que a empresa seja selecionada corretamente após carregar os dados
      if (reserva.empresaId) {
        this.reservaForm.patchValue({
          empresaId: parseInt(reserva.empresaId.toString())
        });
        console.log('EmpresaId redefinido após timeout:', reserva.empresaId);
      }

      console.log('apartamentosData final:', this.apartamentosData);
      console.log('Formulário final:', this.reservaForm.value);

      // Forçar detecção de mudanças para atualizar os selects
      this.cdr.detectChanges();
    }, 500); // Aguardar 500ms para os dados carregarem
  }

  onSubmit(): void {
    this.formSubmitted = true;
    this.showValidationErrors = true;

    if (this.reservaForm.valid && this.validarApartamentos()) {
      const formData = this.prepararDadosParaEnvio();

      if (this.isEditMode) {
        this.atualizarReserva(formData);
      } else {
        this.criarReserva(formData);
      }
    } else {
      // Verificar erros específicos
      const empresaControl = this.reservaForm.get('empresaId');
      if (empresaControl?.errors) {
        this.snackBar.open(
          'Por favor, selecione uma empresa válida',
          'Fechar',
          {
            duration: 5000,
          }
        );
        return;
      }

      if (!this.apartamentosData || this.apartamentosData.length === 0) {
        this.snackBar.open(
          'Adicione pelo menos um apartamento para continuar',
          'Fechar',
          {
            duration: 5000,
          }
        );
        return;
      }

      const apartamentosInvalidos = this.apartamentosData.filter(apt => !this.isApartamentoValido(apt));
      if (apartamentosInvalidos.length > 0) {
        this.snackBar.open(
          `Complete os dados obrigatórios de ${apartamentosInvalidos.length} apartamento(s)`,
          'Fechar',
          {
            duration: 5000,
          }
        );
        return;
      }

      this.snackBar.open(
        'Verifique os campos destacados em vermelho',
        'Fechar',
        {
          duration: 5000,
        }
      );
    }
  }

  // Métodos auxiliares para validação
  isEmpresaInvalid(): boolean {
    if (!this.showValidationErrors) return false;
    const empresaControl = this.reservaForm.get('empresaId');
    return !!(empresaControl?.invalid && (empresaControl?.dirty || empresaControl?.touched || this.formSubmitted));
  }

  getEmpresaErrorMessage(): string {
    const empresaControl = this.reservaForm.get('empresaId');
    if (empresaControl?.errors?.['required'] || empresaControl?.errors?.['empresaObrigatoria']) {
      return 'Empresa é obrigatória';
    }
    return '';
  }

  private validarApartamentos(): boolean {
    return this.apartamentosData.every(apartamento =>
      apartamento.apartamentosId &&
      apartamento.clientesId &&
      apartamento.tipoHospedagensId &&
      apartamento.dataEntrada &&
      apartamento.dataSaida &&
      apartamento.valorDiaria > 0
    );
  }

  // Método público para validar se o botão deve estar habilitado
  isFormularioValido(): boolean {
    // Verificar se o formulário principal está válido
    if (!this.reservaForm.valid) {
      return false;
    }

    // Verificar se existe pelo menos um apartamento
    if (!this.apartamentosData || this.apartamentosData.length === 0) {
      return false;
    }

    // Verificar se todos os apartamentos têm os campos obrigatórios preenchidos
    return this.validarApartamentos();
  }

  // Método para verificar apartamento específico
  isApartamentoValido(apartamento: ApartamentoTable): boolean {
    return !!(
      apartamento.apartamentosId &&
      apartamento.clientesId &&
      apartamento.tipoHospedagensId &&
      apartamento.dataEntrada &&
      apartamento.dataSaida
    );
  }

  // Métodos para verificar campos específicos individualmente
  isCampoApartamentoInvalido(apartamento: ApartamentoTable): boolean {
    return this.showValidationErrors && !apartamento.apartamentosId;
  }

  isCampoClienteInvalido(apartamento: ApartamentoTable): boolean {
    return this.showValidationErrors && !apartamento.clientesId;
  }

  isCampoTipoHospedagemInvalido(apartamento: ApartamentoTable): boolean {
    return this.showValidationErrors && !apartamento.tipoHospedagensId;
  }

  isCampoDataEntradaInvalido(apartamento: ApartamentoTable): boolean {
    return this.showValidationErrors && !apartamento.dataEntrada;
  }

  isCampoDataSaidaInvalido(apartamento: ApartamentoTable): boolean {
    return this.showValidationErrors && !apartamento.dataSaida;
  }

  // Método para obter mensagem de validação do formulário
  getMensagemValidacao(): string {
    if (!this.showValidationErrors && !this.formSubmitted) {
      return '';
    }

    if (!this.reservaForm.valid) {
      const empresaControl = this.reservaForm.get('empresaId');
      if (empresaControl?.errors) {
        return 'Selecione uma empresa';
      }
      return 'Preencha todos os campos obrigatórios do formulário';
    }

    if (!this.apartamentosData || this.apartamentosData.length === 0) {
      return 'Adicione pelo menos um apartamento para continuar';
    }

    const apartamentosInvalidos = this.apartamentosData.filter(apt => !this.isApartamentoValido(apt));
    if (apartamentosInvalidos.length > 0) {
      return `${apartamentosInvalidos.length} apartamento(s) com dados incompletos`;
    }

    return '';
  }

  // Método para limpar validações
  limparValidacoes(): void {
    this.showValidationErrors = false;
    this.formSubmitted = false;
  }

  // Método para calcular apartamentos incompletos
  getApartamentosIncompletos(): number {
    if (!this.apartamentosData) return 0;
    return this.apartamentosData.length - this.apartamentosData.filter(apt => this.isApartamentoValido(apt)).length;
  }

  private prepararDadosParaEnvio(): any {
    const formValue = this.reservaForm.value;

    const apartamentosReservados = this.apartamentosData.map((apartamento) => ({
      apartamentosId: apartamento.apartamentosId,
      dataEntrada: this.formatDateForAPI(apartamento.dataEntrada),
      dataSaida: this.formatDateForAPI(apartamento.dataSaida),
      clientesId: apartamento.clientesId,
      tipoHospedagensId: apartamento.tipoHospedagensId,
      valorDiaria: apartamento.valorDiaria,
      total: apartamento.total,
      reservaConfirmada: apartamento.reservaConfirmada,
      reservaNoShow: apartamento.reservaNoShow
    }));

    const dadosCompletos = {
      npx: formValue.npx,
      quantidadeQuartos: formValue.quantidadeQuartos,
      empresaId: formValue.empresaId,
      apartamentosReservados: apartamentosReservados,
      id: formValue.reservasId
    };

    return dadosCompletos;
  }

  private criarReserva(reserva: any): void {
    console.log('Criando reserva com os seguintes dados:', reserva);
    this.reservaService
      .create(reserva)
      .pipe(takeUntil(this.destroySubject))
      .subscribe(
        (response: any) => {
          this.showMessage(
            'Sucesso',
            'Reserva criada com sucesso',
            'success'
          ).then(() => this.activeModal.close('Save click'));
        },
        (error: any) => {
          const errorMessage =
          error.error?.Errors?.[0] ||
          error.error?.message ||
          'An unexpected error occurred2.';
          console.error('Erro ao criar reserva:', errorMessage);
        /*   this.showMessage(
            'Erro',
            'Ocorreu um erro ao criar reserva. Tente novamente',
            'error'
          ); */

        }
      );
  }

  private atualizarReserva(reserva: any): void {
    this.reservaService
      .update(reserva)
      .pipe(takeUntil(this.destroySubject))
      .subscribe(
        (response: any) => {
          this.showMessage(
            'Sucesso',
            'Reserva atualizada com sucesso',
            'success'
          ).then(() => {
            this.activeModal.close('Update click');
            this.router.navigate(['/Reservas/lista']);
          });
        },
        (error: any) => {
          const errorMessage =
          error.error?.Errors?.[0] ||
          error.error?.message ||
          'An unexpected error occurred2.';

         /*  this.showMessage(
            'Erro',
            `Erro ao atualizar reserva: ${error.error?.message || error.message || 'Erro desconhecido'}`,
            'error'
          ); */
        }
      );
  }

  // Métodos auxiliares para obter nomes para exibição
  getNomeCliente(clienteId: number | null): string {
    if (!clienteId || !this.clientes) return '';
    const cliente = this.clientes.find((c: any) => c.id === clienteId);
    return cliente ? cliente.nome : '';
  }

  getNomeApartamento(apartamentoId: number | null): string {
    if (!apartamentoId || !this.apartamentosDisponiveis) return '';

    let apartamento: any = null;

    // Buscar diretamente se for array
    if (Array.isArray(this.apartamentosDisponiveis)) {
      apartamento = this.apartamentosDisponiveis.find((a: any) => a.id === apartamentoId);
    }

    // Buscar na propriedade data se existir
    if (!apartamento && this.apartamentosDisponiveis.data && Array.isArray(this.apartamentosDisponiveis.data)) {
      apartamento = this.apartamentosDisponiveis.data.find((a: any) => a.id === apartamentoId);
    }

    return apartamento ? apartamento.codigo : '';
  }

  getNomeTipoHospedagem(tipoId: number | null): string {
    if (!tipoId || !this.tiposHospedagem) return '';
    const tipo = this.tiposHospedagem.find((t: any) => t.id === tipoId);
    return tipo ? tipo.nome : '';
  }

  cancelar(): void {
    this.router.navigate(['/reservas']);
  }

  // Função para otimizar a renderização dos selects
  trackByApartamentoId(index: number, apartamento: any): any {
    return apartamento ? apartamento.id : index;
  }

  trackByEmpresaId(index: number, empresa: any): any {
    return empresa ? empresa.id : index;
  }

  // Funções para corrigir problemas de fuso horário com datas
  private formatDateForInput(dateValue: any): string {
    if (!dateValue) {
      return new Date().toISOString().split('T')[0];
    }

    // Se é uma string de data, criar nova data local
    if (typeof dateValue === 'string') {
      // Se a string já está no formato YYYY-MM-DD, usar diretamente
      if (/^\d{4}-\d{2}-\d{2}$/.test(dateValue)) {
        return dateValue;
      }

      // Se tem informação de tempo/timezone, extrair apenas a data
      if (dateValue.includes('T')) {
        return dateValue.split('T')[0];
      }

      // Para outros formatos, tentar criar uma data local
      const date = new Date(dateValue + 'T00:00:00');
      return this.getLocalDateString(date);
    }

    // Se é um objeto Date
    if (dateValue instanceof Date) {
      return this.getLocalDateString(dateValue);
    }

    // Fallback para outros tipos
    const date = new Date(dateValue);
    return this.getLocalDateString(date);
  }

  private getLocalDateString(date: Date): string {
    // Obter a data local sem interferência do fuso horário
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  }

  private formatDateForAPI(dateString: string): string {
    if (!dateString) return '';

    // Se já está no formato correto, retornar como está
    if (/^\d{4}-\d{2}-\d{2}$/.test(dateString)) {
      return dateString;
    }

    // Tentar converter para o formato esperado pela API
    const date = new Date(dateString + 'T00:00:00');
    return this.getLocalDateString(date);
  }

  ngOnDestroy() {
    this.destroySubject.next();
    this.destroySubject.complete();
  }
}
