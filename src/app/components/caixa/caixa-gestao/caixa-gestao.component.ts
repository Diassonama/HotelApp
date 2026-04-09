import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { MatSnackBar } from '@angular/material/snack-bar';

export interface TransacaoCaixa {
  id?: string;
  tipo: 'entrada' | 'saida';
  categoria: string;
  descricao: string;
  valor: number;
  dataTransacao: Date;
  observacoes?: string;
  responsavel: string;
  comprovante?: string;
  formaPagamento: string;
  status: 'pendente' | 'confirmado' | 'cancelado';
  createdAt?: Date;
  updatedAt?: Date;
}

export interface CategoriaCaixa {
  id: string;
  nome: string;
  tipo: 'entrada' | 'saida' | 'ambos';
  cor: string;
  icone: string;
  ativo: boolean;
}

export interface ResumoFinanceiro {
  totalEntradas: number;
  totalSaidas: number;
  saldoAtual: number;
  transacoesHoje: number;
  ultimaTransacao?: TransacaoCaixa;
}

@Component({
  selector: 'app-caixa-gestao',
  templateUrl: './caixa-gestao.component.html',
  styleUrls: ['./caixa-gestao.component.scss']
})
export class CaixaGestaoComponent implements OnInit {
  caixaForm: FormGroup;
  tipoTransacao: 'entrada' | 'saida' = 'entrada';
  isLoading = false;

  // Dados
  transacoes: TransacaoCaixa[] = [];
  categorias: CategoriaCaixa[] = [
    // Categorias de Entrada
    { id: 'vendas', nome: 'Vendas de Serviços', tipo: 'entrada', cor: '#28a745', icone: 'shopping_bag', ativo: true },
    { id: 'recebimentos', nome: 'Recebimentos', tipo: 'entrada', cor: '#20c997', icone: 'account_balance_wallet', ativo: true },
    { id: 'devolucoes', nome: 'Devoluções', tipo: 'entrada', cor: '#17a2b8', icone: 'assignment_return', ativo: true },
    { id: 'outros-entrada', nome: 'Outras Entradas', tipo: 'entrada', cor: '#6f42c1', icone: 'add_circle', ativo: true },

    // Categorias de Saída
    { id: 'fornecedores', nome: 'Pagamento Fornecedores', tipo: 'saida', cor: '#dc3545', icone: 'business', ativo: true },
    { id: 'salarios', nome: 'Salários e Encargos', tipo: 'saida', cor: '#fd7e14', icone: 'people', ativo: true },
    { id: 'despesas-operacionais', nome: 'Despesas Operacionais', tipo: 'saida', cor: '#e83e8c', icone: 'receipt_long', ativo: true },
    { id: 'manutencao', nome: 'Manutenção', tipo: 'saida', cor: '#6c757d', icone: 'build', ativo: true },
    { id: 'impostos', nome: 'Impostos e Taxas', tipo: 'saida', cor: '#495057', icone: 'account_balance', ativo: true },
    { id: 'outros-saida', nome: 'Outras Saídas', tipo: 'saida', cor: '#343a40', icone: 'remove_circle', ativo: true }
  ];

  formasPagamento = [
    { value: 'dinheiro', label: 'Dinheiro', icone: 'payments' },
    { value: 'cartao-credito', label: 'Cartão de Crédito', icone: 'credit_card' },
    { value: 'cartao-debito', label: 'Cartão de Débito', icone: 'credit_card' },
    { value: 'pix', label: 'PIX', icone: 'qr_code' },
    { value: 'transferencia', label: 'Transferência Bancária', icone: 'account_balance' },
    { value: 'cheque', label: 'Cheque', icone: 'receipt' }
  ];

  resumoFinanceiro: ResumoFinanceiro = {
    totalEntradas: 0,
    totalSaidas: 0,
    saldoAtual: 0,
    transacoesHoje: 0
  };

  constructor(
    private fb: FormBuilder,
    private snackBar: MatSnackBar
  ) {
    this.initForm();
  }

  ngOnInit(): void {
    this.carregarTransacoes();
    this.calcularResumo();
  }

  private initForm(): void {
    this.caixaForm = this.fb.group({
      tipo: [this.tipoTransacao, [Validators.required]],
      categoria: ['', [Validators.required]],
      descricao: ['', [Validators.required, Validators.minLength(3)]],
      valor: ['', [Validators.required, Validators.min(0.01)]],
      dataTransacao: [new Date(), [Validators.required]],
      observacoes: [''],
      responsavel: ['', [Validators.required]],
      formaPagamento: ['', [Validators.required]],
      comprovante: ['']
    });
  }

  onTipoChange(tipo: 'entrada' | 'saida'): void {
    this.tipoTransacao = tipo;
    this.caixaForm.patchValue({ tipo });
    this.caixaForm.get('categoria')?.setValue('');
  }

  get categoriasDisponiveis(): CategoriaCaixa[] {
    return this.categorias.filter(cat =>
      cat.tipo === this.tipoTransacao || cat.tipo === 'ambos'
    );
  }



  onSubmit(): void {
    if (this.caixaForm.valid) {
      this.isLoading = true;

      const novaTransacao: TransacaoCaixa = {
        id: this.generateId(),
        ...this.caixaForm.value,
        status: 'confirmado',
        createdAt: new Date(),
        updatedAt: new Date()
      };

      // Simular salvamento
      setTimeout(() => {
        this.transacoes.unshift(novaTransacao);
        this.calcularResumo();
        this.resetForm();
        this.isLoading = false;

        const tipoTexto = this.tipoTransacao === 'entrada' ? 'Entrada' : 'Saída';
        this.snackBar.open(
          `${tipoTexto} registrada com sucesso!`,
          'Fechar',
          { duration: 3000, panelClass: ['success-snackbar'] }
        );
      }, 1000);
    } else {
      this.markFormGroupTouched();
      this.snackBar.open(
        'Por favor, preencha todos os campos obrigatórios!',
        'Fechar',
        { duration: 3000, panelClass: ['error-snackbar'] }
      );
    }
  }

  private resetForm(): void {
    this.caixaForm.reset();
    this.caixaForm.patchValue({
      tipo: this.tipoTransacao,
      dataTransacao: new Date()
    });
  }

  private markFormGroupTouched(): void {
    Object.keys(this.caixaForm.controls).forEach(key => {
      const control = this.caixaForm.get(key);
      control?.markAsTouched();
    });
  }

  private carregarTransacoes(): void {
    // Simular dados iniciais
    this.transacoes = [
      {
        id: '1',
        tipo: 'entrada',
        categoria: 'vendas',
        descricao: 'Serviço de lavandaria - Cliente João',
        valor: 45.50,
        dataTransacao: new Date(),
        responsavel: 'Maria Silva',
        formaPagamento: 'dinheiro',
        status: 'confirmado',
        createdAt: new Date()
      },
      {
        id: '2',
        tipo: 'saida',
        categoria: 'fornecedores',
        descricao: 'Compra de produtos de limpeza',
        valor: 120.00,
        dataTransacao: new Date(Date.now() - 86400000),
        responsavel: 'João Santos',
        formaPagamento: 'cartao-credito',
        status: 'confirmado',
        createdAt: new Date(Date.now() - 86400000)
      }
    ];
  }

  private calcularResumo(): void {
    const hoje = new Date();
    hoje.setHours(0, 0, 0, 0);

    const transacoesHoje = this.transacoes.filter(t => {
      const dataTransacao = new Date(t.dataTransacao);
      dataTransacao.setHours(0, 0, 0, 0);
      return dataTransacao.getTime() === hoje.getTime();
    });

    this.resumoFinanceiro = {
      totalEntradas: this.transacoes
        .filter(t => t.tipo === 'entrada' && t.status === 'confirmado')
        .reduce((sum, t) => sum + t.valor, 0),
      totalSaidas: this.transacoes
        .filter(t => t.tipo === 'saida' && t.status === 'confirmado')
        .reduce((sum, t) => sum + t.valor, 0),
      saldoAtual: 0,
      transacoesHoje: transacoesHoje.length,
      ultimaTransacao: this.transacoes[0]
    };

    this.resumoFinanceiro.saldoAtual =
      this.resumoFinanceiro.totalEntradas - this.resumoFinanceiro.totalSaidas;
  }

  formatarMoeda(valor: number): string {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'EUR'
    }).format(valor);
  }

  formatarData(data: Date): string {
    return new Intl.DateTimeFormat('pt-BR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    }).format(new Date(data));
  }

  getCategoriaInfo(categoriaId: string): CategoriaCaixa | undefined {
    return this.categorias.find(cat => cat.id === categoriaId);
  }

  getFormaPagamentoInfo(formaPagamento: string) {
    return this.formasPagamento.find(fp => fp.value === formaPagamento);
  }

  excluirTransacao(transacao: TransacaoCaixa): void {
    if (confirm('Tem certeza que deseja excluir esta transação?')) {
      this.transacoes = this.transacoes.filter(t => t.id !== transacao.id);
      this.calcularResumo();
      this.snackBar.open(
        'Transação excluída com sucesso!',
        'Fechar',
        { duration: 3000, panelClass: ['success-snackbar'] }
      );
    }
  }

  private generateId(): string {
    return Date.now().toString(36) + Math.random().toString(36).substr(2);
  }

  // Validação personalizada
  hasError(fieldName: string, errorType: string): boolean {
    const field = this.caixaForm.get(fieldName);
    return !!(field?.hasError(errorType) && (field?.dirty || field?.touched));
  }

  getErrorMessage(fieldName: string): string {
    const field = this.caixaForm.get(fieldName);

    if (field?.hasError('required')) {
      return 'Este campo é obrigatório';
    }
    if (field?.hasError('minlength')) {
      return 'Mínimo de 3 caracteres';
    }
    if (field?.hasError('min')) {
      return 'Valor deve ser maior que zero';
    }

    return '';
  }
}
