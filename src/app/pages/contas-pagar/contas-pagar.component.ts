import { Component, OnInit, OnDestroy } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';
import Swal from 'sweetalert2';
import { ContasService } from '../../core/services/contas.service';
import { EmpresaService } from '../../core/services/empresa.service';
import { TipoPagamentosService } from '../../core/services/tipo-pagamentos.service';
import { CaixaService } from '../../core/services/caixa.service';
//import { AuthService } from '../../core/services/auth.service';
import { EstadoConta, ContaPagar } from '../../core/models/contas.model';
import { AuthService } from 'app/core/services';

@Component({
  selector: 'app-contas-pagar',
  templateUrl: './contas-pagar.component.html',
  styleUrls: ['./contas-pagar.component.scss']
})
export class ContasPagarComponent implements OnInit, OnDestroy {
  contaForm!: FormGroup;
  pagamentoForm!: FormGroup;

  contas: ContaPagar[] = [];
  empresas: any[] = [];
  tiposPagamento: any[] = [];
  planoContas: any[] = [];

  mostrarFormulario = false;
  mostrarPagamento = false;
  contaSelecionada: ContaPagar | null = null;
  loading = false;
  caixaAtualId: number = 0;
  usuarioId: string = '';

  estadoConta = EstadoConta;
  documentoContador = 1;

  private destroy$ = new Subject<void>();

  constructor(
    private fb: FormBuilder,
    private contasService: ContasService,
    private empresaService: EmpresaService,
    private tipoPagamentosService: TipoPagamentosService,
    private caixaService: CaixaService,
    private authService: AuthService
  ) {}

  ngOnInit(): void {
    this.initForms();
    this.carregarDados();
    this.carregarContas();
    this.obterUsuarioId();
    this.obterCaixaAtual();
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  initForms(): void {
    this.contaForm = this.fb.group({
      empresaId: [''],
      fornecedorNome: ['', Validators.required],
      valor: ['', [Validators.required, Validators.min(0.01)]],
      vencimento: [''],
      documento: ['', Validators.required],
      observacao: ['']
    });

    this.pagamentoForm = this.fb.group({
      valor: ['', [Validators.required, Validators.min(0.01)]],
      tipoPagamentosId: ['', Validators.required],
     // planoDeContasId: ['', Validators.required],
      observacao: ['']
    });
  }

  obterUsuarioId(): void {
    this.usuarioId = this.authService.getUserId() || '';
  }

  obterCaixaAtual(): void {
    this.caixaService.caixaAtual({})
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (response: any) => {
          console.log('Caixa atual:', response);
          this.caixaAtualId = response || 0;
        },
        error: (error) => {
          console.error('Erro ao obter caixa:', error);
        }
      });
  }

  carregarDados(): void {
    // Carregar empresas
    this.empresaService.loadAll({})
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (response: any) => {
          this.empresas = response.data || response;
        },
        error: (error) => console.error('Erro ao carregar empresas:', error)
      });

    // Carregar tipos de pagamento
    this.tipoPagamentosService.loadAll({})
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (response: any) => {
          this.tiposPagamento = response.data || response;
        },
        error: (error) => console.error('Erro ao carregar tipos de pagamento:', error)
      });

    // TODO: Carregar plano de contas quando disponível
    this.planoContas = [
      { id: 1, descricao: 'Despesas Operacionais' },
      { id: 2, descricao: 'Fornecedores' },
      { id: 3, descricao: 'Outras Despesas' }
    ];
  }

  carregarContas(): void {
    this.loading = true;
    this.contasService.listarContasPagarPendentes()
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (response) => {
          this.contas = response.data || [];
          this.loading = false;
        },
        error: (error) => {
          console.error('Erro ao carregar contas:', error);
          Swal.fire('Erro', 'Não foi possível carregar as contas a pagar', 'error');
          this.loading = false;
        }
      });
  }

  abrirFormulario(): void {
    this.mostrarFormulario = true;
    this.contaForm.reset();
    const numeroDocumento = this.gerarNumeroDocumento('CP');
    this.contaForm.patchValue({ documento: numeroDocumento });
  }

  fecharFormulario(): void {
    this.mostrarFormulario = false;
    this.contaForm.reset();
  }

  onSubmit(): void {
    if (this.contaForm.invalid) {
      Object.keys(this.contaForm.controls).forEach(key => {
        this.contaForm.get(key)?.markAsTouched();
      });
      return;
    }

    const formValue = this.contaForm.value;
    const request = {
      empresaId: formValue.empresaId || null,
      fornecedorNome: formValue.fornecedorNome,
      valor: parseFloat(formValue.valor),
      vencimento: formValue.vencimento || null,
      documento: formValue.documento,
      observacao: formValue.observacao
    };

    this.loading = true;
    this.contasService.criarContaPagar(request)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (response) => {
          Swal.fire('Sucesso', 'Conta a pagar criada com sucesso!', 'success');
          this.fecharFormulario();
          this.carregarContas();
          this.loading = false;
        },
        error: (error) => {
          console.error('Erro ao criar conta:', error);
          Swal.fire('Erro', error.error?.message || 'Não foi possível criar a conta a pagar', 'error');
          this.loading = false;
        }
      });
  }

  abrirPagamento(conta: ContaPagar): void {
    this.contaSelecionada = conta;
    this.mostrarPagamento = true;
    this.pagamentoForm.reset();
    this.pagamentoForm.patchValue({
      valor: conta.saldo
    });
  }

  fecharPagamento(): void {
    this.mostrarPagamento = false;
    this.contaSelecionada = null;
    this.pagamentoForm.reset();
  }

  onPagar(): void {
    if (this.pagamentoForm.invalid || !this.contaSelecionada) {
      Object.keys(this.pagamentoForm.controls).forEach(key => {
        this.pagamentoForm.get(key)?.markAsTouched();
      });
      return;
    }

    if (this.caixaAtualId === 0) {
      Swal.fire('Atenção', 'Nenhum caixa aberto. Abra um caixa para realizar pagamentos.', 'warning');
      return;
    }


    const formValue = this.pagamentoForm.value;
    const request = {
      contaPagarId: this.contaSelecionada.id,
      valor: parseFloat(formValue.valor),
      tipoPagamentosId: formValue.tipoPagamentosId,
     // caixasId: this.caixaAtualId,
     // planoDeContasId: formValue.planoDeContasId,
      observacao: formValue.observacao,
      utilizadoresId: this.usuarioId
    };

    this.loading = true;
    this.contasService.pagarContaPagar(this.contaSelecionada.id, request)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (response) => {
          Swal.fire('Sucesso', 'Pagamento registrado e lançado no caixa!', 'success');
          this.fecharPagamento();
          this.carregarContas();
          this.loading = false;
        },
        error: (error) => {
          console.error('Erro ao pagar conta:', error);
          Swal.fire('Erro', error.error?.message || 'Não foi possível realizar o pagamento', 'error');
          this.loading = false;
        }
      });
  }

  gerarNumeroDocumento(prefixo: string): string {
    const ultimoContador = localStorage.getItem('contaPagarDocumentoContador');

    if (ultimoContador) {
      this.documentoContador = parseInt(ultimoContador, 10) + 1;
    }

    localStorage.setItem('contaPagarDocumentoContador', this.documentoContador.toString());
    return `${prefixo}${this.documentoContador.toString().padStart(4, '0')}`;
  }

  getEstadoClass(estado: EstadoConta): string {
    switch (estado) {
      case EstadoConta.Pendente: return 'badge-warning';
      case EstadoConta.Parcial: return 'badge-info';
      case EstadoConta.Paga: return 'badge-success';
      case EstadoConta.Cancelada: return 'badge-danger';
      default: return 'badge-secondary';
    }
  }

  formatCurrency(value: number): string {
    return new Intl.NumberFormat('pt-AO', {
      style: 'currency',
      currency: 'AOA'
    }).format(value);
  }
}
