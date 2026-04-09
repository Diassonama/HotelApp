import { Component, OnInit, OnDestroy } from '@angular/core';
import { FormBuilder, Validators, FormArray } from '@angular/forms';
import { Subject } from 'rxjs';
import { takeUntil, debounceTime } from 'rxjs/operators';
import Swal, { SweetAlertIcon } from 'sweetalert2';

declare var $: any;

@Component({
  selector: 'app-vendas',
  templateUrl: './vendas.component.html',
  styleUrls: ['./vendas.component.scss']
})
export class VendasComponent implements OnInit, OnDestroy {
  [x: string]: any;

  private destroySubject: Subject<void> = new Subject();

  // Forms
  clienteForm = this.fb.group({
    clienteId: [''],
    tipoCliente: ['balcao', Validators.required], // balcao, registrado
    nomeCliente: [''],
    telefoneCliente: [''],
    emailCliente: ['']
  });

  vendaForm = this.fb.group({
    itensVenda: this.fb.array([]),
    observacoes: [''],
    tipoVenda: ['balcao', Validators.required], // balcao, delivery, mesa
    desconto: [0, [Validators.min(0), Validators.max(100)]],
    taxaServico: [0, [Validators.min(0), Validators.max(50)]]
  });

  pagamentoForm = this.fb.group({
    valorTotal: [0, Validators.required],
    valorDesconto: [0],
    valorTaxaServico: [0],
    valorFinal: [0, Validators.required],
    valorPago: [0, [Validators.required, Validators.min(0.01)]],
    tipoPagamentoId: ['', Validators.required],
    observacoesPagamento: ['']
  });

  // Data
  clientes: any[] = [];
  produtos: any[] = [];
  produtosFiltrados: any[] = [];
  tiposPagamento: any[] = [];
  clienteAtual: any = null;

  // Filtros e busca
  termoBusca: string = '';
  tipoVendaSelecionado: string = 'balcao';
  categoriaFiltro: string = '';

  // Estado
  carrinhoVenda: any[] = [];
  totalVenda: number = 0;
  valorDesconto: number = 0;
  valorTaxaServico: number = 0;
  valorFinal: number = 0;
  showPagamento: boolean = false;

  // Modal de produtos
  showModalProdutos: boolean = false;
  produtoSelecionadoModal: any = null;
  quantidadeModal: number = 1;

  constructor(
    private fb: FormBuilder
  ) {
  }

  ngOnInit(): void {
    this.loadClientes();
    this.loadProdutos();
    this.loadTiposPagamento();
    this.setupFormSubscriptions();
  }

  ngOnDestroy(): void {
    this.destroySubject.next();
    this.destroySubject.complete();
  }

  private setupFormSubscriptions(): void {
    // Quando selecionar cliente
    this.clienteForm.get('clienteId')?.valueChanges
      .pipe(takeUntil(this.destroySubject))
      .subscribe(clienteId => {
        if (clienteId) {
          this.selecionarCliente(clienteId);
        }
      });

    // Quando mudar tipo de cliente
    this.clienteForm.get('tipoCliente')?.valueChanges
      .pipe(takeUntil(this.destroySubject))
      .subscribe(tipo => {
        this.resetarCliente();
        if (tipo === 'registrado') {
          this.loadClientes();
        }
      });

    // Filtrar produtos por tipo de venda
    this.vendaForm.get('tipoVenda')?.valueChanges
      .pipe(takeUntil(this.destroySubject))
      .subscribe(tipo => {
        this.tipoVendaSelecionado = tipo;
        this.filtrarProdutos();
      });

    // Calcular valores quando desconto ou taxa mudar
    this.vendaForm.get('desconto')?.valueChanges
      .pipe(takeUntil(this.destroySubject))
      .subscribe(() => this.calcularValores());

    this.vendaForm.get('taxaServico')?.valueChanges
      .pipe(takeUntil(this.destroySubject))
      .subscribe(() => this.calcularValores());
  }

  // ===== CARREGAMENTO DE DADOS =====
  private loadClientes(): void {
    // Simular dados de clientes - substituir por service real
    this.clientes = [
      { id: 1, nome: 'João Silva', telefone: '(11) 99999-9999', email: 'joao@email.com', tipo: 'VIP' },
      { id: 2, nome: 'Maria Santos', telefone: '(11) 88888-8888', email: 'maria@email.com', tipo: 'Regular' },
      { id: 3, nome: 'Pedro Costa', telefone: '(11) 77777-7777', email: 'pedro@email.com', tipo: 'Regular' },
      { id: 4, nome: 'Ana Oliveira', telefone: '(11) 66666-6666', email: 'ana@email.com', tipo: 'VIP' }
    ];
  }

  private loadProdutos(): void {
    // Simular dados de produtos para venda - substituir por service real
    this.produtos = [
      // Bebidas
      { id: 1, nome: 'Coca-Cola 350ml', descricao: 'Refrigerante Coca-Cola lata', preco: 4.50, categoria: 'bebidas', disponivel: true },
      { id: 2, nome: 'Água Mineral 500ml', descricao: 'Água mineral sem gás', preco: 2.00, categoria: 'bebidas', disponivel: true },
      { id: 3, nome: 'Suco de Laranja', descricao: 'Suco natural de laranja 300ml', preco: 6.00, categoria: 'bebidas', disponivel: true },
      { id: 4, nome: 'Cerveja Heineken', descricao: 'Cerveja Heineken long neck 330ml', preco: 8.50, categoria: 'bebidas', disponivel: true },

      // Lanches
      { id: 5, nome: 'Sanduíche Natural', descricao: 'Pão integral com peito de peru e salada', preco: 12.00, categoria: 'lanches', disponivel: true },
      { id: 6, nome: 'Hambúrguer Artesanal', descricao: 'Hambúrguer 180g com batata frita', preco: 25.00, categoria: 'lanches', disponivel: true },
      { id: 7, nome: 'Wrap de Frango', descricao: 'Wrap com frango grelhado e vegetais', preco: 15.00, categoria: 'lanches', disponivel: true },

      // Doces
      { id: 8, nome: 'Brownie com Sorvete', descricao: 'Brownie de chocolate com sorvete de baunilha', preco: 18.00, categoria: 'doces', disponivel: true },
      { id: 9, nome: 'Torta de Limão', descricao: 'Fatia de torta de limão siciliano', preco: 14.00, categoria: 'doces', disponivel: true },

      // Pratos
      { id: 10, nome: 'Prato Executivo', descricao: 'Arroz, feijão, bife e salada', preco: 22.00, categoria: 'pratos', disponivel: true },
      { id: 11, nome: 'Salmão Grelhado', descricao: 'Salmão com legumes e arroz integral', preco: 35.00, categoria: 'pratos', disponivel: true },
      { id: 12, nome: 'Risoto de Camarão', descricao: 'Risoto cremoso com camarões grandes', preco: 42.00, categoria: 'pratos', disponivel: true }
    ];

    this.filtrarProdutos();
  }

  private loadTiposPagamento(): void {
    // Simular tipos de pagamento - substituir por service real
    this.tiposPagamento = [
      { id: 1, nome: 'Dinheiro', taxa: 0, aceita: true },
      { id: 2, nome: 'Cartão de Débito', taxa: 1.5, aceita: true },
      { id: 3, nome: 'Cartão de Crédito', taxa: 2.5, aceita: true },
      { id: 4, nome: 'PIX', taxa: 0, aceita: true },
      { id: 5, nome: 'Vale Refeição', taxa: 0, aceita: true }
    ];
  }

  // ===== MÉTODOS DE SELEÇÃO =====
  private selecionarCliente(clienteId: string): void {
    this.clienteAtual = this.clientes.find(c => c.id.toString() === clienteId);
    if (this.clienteAtual) {
      this.clienteForm.patchValue({
        nomeCliente: this.clienteAtual.nome,
        telefoneCliente: this.clienteAtual.telefone,
        emailCliente: this.clienteAtual.email
      });
    }
  }

  private resetarCliente(): void {
    this.clienteAtual = null;
    this.clienteForm.patchValue({
      clienteId: '',
      nomeCliente: '',
      telefoneCliente: '',
      emailCliente: ''
    });
  }

  // ===== FILTROS E BUSCA =====
  filtrarProdutos(): void {
    this.produtosFiltrados = this.produtos.filter(produto => {
      let matches = produto.disponivel;

      // Filtro por termo de busca
      if (this.termoBusca) {
        const termo = this.termoBusca.toLowerCase();
        matches = matches && (
          produto.nome.toLowerCase().includes(termo) ||
          produto.descricao.toLowerCase().includes(termo)
        );
      }

      // Filtro por categoria
      if (this.categoriaFiltro) {
        matches = matches && produto.categoria === this.categoriaFiltro;
      }

      return matches;
    });
  }

  onBuscaProduto(termo: string): void {
    this.termoBusca = termo;
    this.filtrarProdutos();
  }

  onFiltroCategoria(categoria: string): void {
    this.categoriaFiltro = categoria;
    this.filtrarProdutos();
  }

  getCategorias(): string[] {
    const categorias = [...new Set(this.produtos.map(p => p.categoria))];
    return categorias;
  }

  // ===== CARRINHO DE VENDAS =====
  adicionarProdutoCarrinho(produto: any): void {
    const itemExistente = this.carrinhoVenda.find(item => item.produtoId === produto.id);

    if (itemExistente) {
      itemExistente.quantidade++;
      itemExistente.subtotal = itemExistente.quantidade * itemExistente.preco;
    } else {
      const novoItem = {
        produtoId: produto.id,
        nomeProduto: produto.nome,
        descricao: produto.descricao,
        preco: produto.preco,
        quantidade: 1,
        subtotal: produto.preco,
        categoria: produto.categoria
      };
      this.carrinhoVenda.push(novoItem);
    }

    this.calcularValores();
    this.showSuccessMessage('Produto adicionado ao carrinho!');
  }

  removerProdutoCarrinho(index: number): void {
    this.carrinhoVenda.splice(index, 1);
    this.calcularValores();
    this.showInfoMessage('Produto removido do carrinho.');
  }

  alterarQuantidade(index: number, novaQuantidade: number): void {
    if (novaQuantidade <= 0) {
      this.removerProdutoCarrinho(index);
      return;
    }

    this.carrinhoVenda[index].quantidade = novaQuantidade;
    this.carrinhoVenda[index].subtotal = novaQuantidade * this.carrinhoVenda[index].preco;
    this.calcularValores();
  }

  limparCarrinho(): void {
    Swal.fire({
      title: 'Confirmar',
      text: 'Deseja limpar todo o carrinho?',
      icon: 'question',
      showCancelButton: true,
      confirmButtonColor: '#d33',
      cancelButtonColor: '#3085d6',
      confirmButtonText: 'Sim, limpar',
      cancelButtonText: 'Cancelar'
    }).then((result) => {
      if (result.isConfirmed) {
        this.carrinhoVenda = [];
        this.calcularValores();
        this.showInfoMessage('Carrinho limpo.');
      }
    });
  }

  // ===== MODAL DE PRODUTOS =====
  abrirModalProdutos(): void {
    this.showModalProdutos = true;
    this.termoBusca = '';
    this.categoriaFiltro = '';
    this.filtrarProdutos();

    setTimeout(() => {
      $('#modalProdutos').modal('show');
    }, 100);
  }

  fecharModalProdutos(): void {
    this.showModalProdutos = false;
    this.produtoSelecionadoModal = null;
    this.quantidadeModal = 1;
    $('#modalProdutos').modal('hide');
  }

  selecionarProdutoModal(produto: any): void {
    this.produtoSelecionadoModal = produto;
    this.quantidadeModal = 1;
  }

  adicionarProdutoDoModal(): void {
    if (!this.produtoSelecionadoModal || this.quantidadeModal < 1) {
      this.showErrorMessage('Selecione um produto e quantidade válida.');
      return;
    }

    const produto = this.produtoSelecionadoModal;
    const quantidade = this.quantidadeModal;

    const itemExistente = this.carrinhoVenda.find(item => item.produtoId === produto.id);

    if (itemExistente) {
      itemExistente.quantidade += quantidade;
      itemExistente.subtotal = itemExistente.quantidade * itemExistente.preco;
    } else {
      const novoItem = {
        produtoId: produto.id,
        nomeProduto: produto.nome,
        descricao: produto.descricao,
        preco: produto.preco,
        quantidade: quantidade,
        subtotal: produto.preco * quantidade,
        categoria: produto.categoria
      };
      this.carrinhoVenda.push(novoItem);
    }

    this.calcularValores();
    this.showSuccessMessage(`${quantidade}x ${produto.nome} adicionado ao carrinho!`);
    this.fecharModalProdutos();
  }

  alterarQuantidadeModal(novaQuantidade: number | string): void {
    const quantidade = typeof novaQuantidade === 'string' ? parseInt(novaQuantidade, 10) : novaQuantidade;
    if (quantidade >= 1 && !isNaN(quantidade)) {
      this.quantidadeModal = quantidade;
    }
  }

  // ===== CÁLCULOS =====
  calcularValores(): void {
    // Total dos produtos
    this.totalVenda = this.carrinhoVenda.reduce((total, item) => total + item.subtotal, 0);

    // Desconto
    const percentualDesconto = this.vendaForm.get('desconto')?.value || 0;
    this.valorDesconto = (this.totalVenda * percentualDesconto) / 100;

    // Taxa de serviço
    const percentualTaxa = this.vendaForm.get('taxaServico')?.value || 0;
    this.valorTaxaServico = ((this.totalVenda - this.valorDesconto) * percentualTaxa) / 100;

    // Valor final
    this.valorFinal = this.totalVenda - this.valorDesconto + this.valorTaxaServico;

    // Atualizar formulário de pagamento
    this.pagamentoForm.patchValue({
      valorTotal: this.totalVenda,
      valorDesconto: this.valorDesconto,
      valorTaxaServico: this.valorTaxaServico,
      valorFinal: this.valorFinal
    });
  }

  // ===== FINALIZAÇÃO =====
  finalizarVenda(): void {
    if (!this.validarVenda()) {
      return;
    }

    this.showPagamento = true;
    this.calcularValores();

    // Scroll para o modal ou seção de pagamento
    setTimeout(() => {
      $('#modalPagamento').modal('show');
    }, 100);
  }

  private validarVenda(): boolean {
    if (this.carrinhoVenda.length === 0) {
      this.showErrorMessage('Adicione pelo menos um produto ao carrinho.');
      return false;
    }

    if (!this.vendaForm.valid) {
      this.showErrorMessage('Preencha todos os campos obrigatórios.');
      return false;
    }

    return true;
  }

  confirmarPagamento(): void {
    if (!this.pagamentoForm.valid) {
      this.showErrorMessage('Preencha todos os campos de pagamento.');
      return;
    }

    const valorPago = this.pagamentoForm.get('valorPago')?.value || 0;
    if (valorPago < this.valorFinal) {
      this.showErrorMessage('Valor pago é menor que o total da venda.');
      return;
    }

    // Simular processamento da venda
    this.processarVenda();
  }

  private processarVenda(): void {
    const dadosVenda = this.prepararDadosVenda();

    Swal.fire({
      title: 'Processando...',
      text: 'Finalizando a venda',
      allowOutsideClick: false,
      didOpen: () => {
        Swal.showLoading();
      }
    });

    // Simular delay do backend
    setTimeout(() => {
      console.log('Dados da venda:', dadosVenda);

      Swal.fire({
        title: 'Venda Finalizada!',
        text: `Venda processada com sucesso! Total: AOA ${this.valorFinal.toFixed(2)}`,
        icon: 'success',
        showCancelButton: true,
        confirmButtonText: 'Imprimir Comprovante',
        cancelButtonText: 'Nova Venda'
      }).then((result) => {
        if (result.isConfirmed) {
          this.imprimirComprovante(dadosVenda);
        }
        this.resetarVenda();
      });
    }, 2000);
  }

  private prepararDadosVenda(): any {
    return {
      cliente: this.clienteAtual,
      tipoCliente: this.clienteForm.get('tipoCliente')?.value,
      tipoVenda: this.vendaForm.get('tipoVenda')?.value,
      itens: this.carrinhoVenda,
      valores: {
        subtotal: this.totalVenda,
        desconto: this.valorDesconto,
        percentualDesconto: this.vendaForm.get('desconto')?.value,
        taxaServico: this.valorTaxaServico,
        percentualTaxa: this.vendaForm.get('taxaServico')?.value,
        total: this.valorFinal
      },
      pagamento: {
        tipoPagamento: this.pagamentoForm.get('tipoPagamentoId')?.value,
        valorPago: this.pagamentoForm.get('valorPago')?.value,
        troco: this.pagamentoForm.get('valorPago')?.value - this.valorFinal,
        observacoes: this.pagamentoForm.get('observacoesPagamento')?.value
      },
      observacoes: this.vendaForm.get('observacoes')?.value,
      dataVenda: new Date()
    };
  }

  private imprimirComprovante(dadosVenda: any): void {
    // Implementar impressão do comprovante
    console.log('Imprimindo comprovante:', dadosVenda);
    this.showSuccessMessage('Comprovante enviado para impressão!');
  }

  private resetarVenda(): void {
    this.carrinhoVenda = [];
    this.showPagamento = false;
    this.resetarCliente();

    // Reset forms
    this.vendaForm.reset({
      tipoVenda: 'balcao',
      desconto: 0,
      taxaServico: 0
    });

    this.pagamentoForm.reset();
    this.calcularValores();

    $('#modalPagamento').modal('hide');
  }

  // ===== MENSAGENS =====
  private showMessage(title: string, text: string, icon: SweetAlertIcon): Promise<any> {
    return Swal.fire({ title, text, icon, confirmButtonText: 'OK' });
  }

  private showSuccessMessage(message: string): void {
    Swal.fire({
      toast: true,
      position: 'top-end',
      icon: 'success',
      title: message,
      showConfirmButton: false,
      timer: 3000
    });
  }

  private showErrorMessage(message: string): void {
    Swal.fire({
      toast: true,
      position: 'top-end',
      icon: 'error',
      title: message,
      showConfirmButton: false,
      timer: 4000
    });
  }

  private showInfoMessage(message: string): void {
    Swal.fire({
      toast: true,
      position: 'top-end',
      icon: 'info',
      title: message,
      showConfirmButton: false,
      timer: 2000
    });
  }

  // ===== GETTERS =====
  get tipoClienteSelecionado(): string {
    return this.clienteForm.get('tipoCliente')?.value || 'balcao';
  }

  get isClienteRegistrado(): boolean {
    return this.tipoClienteSelecionado === 'registrado';
  }

  get totalItensCarrinho(): number {
    return this.carrinhoVenda.reduce((total, item) => total + item.quantidade, 0);
  }

  get trocoCalculado(): number {
    const valorPago = this.pagamentoForm.get('valorPago')?.value || 0;
    return Math.max(0, valorPago - this.valorFinal);
  }
}
