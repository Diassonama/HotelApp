import { Component, OnInit, OnDestroy } from '@angular/core';
import { FormBuilder, Validators, FormArray } from '@angular/forms';
import { Subject } from 'rxjs';
import { takeUntil, debounceTime } from 'rxjs/operators';
import Swal, { SweetAlertIcon } from 'sweetalert2';

declare var $: any;

@Component({
  selector: 'app-consumo-hospede',
  templateUrl: './consumo-hospede.component.html',
  styleUrls: ['./consumo-hospede.component.scss']
})
export class ConsumoHospedeComponent implements OnInit, OnDestroy {
  [x: string]: any;

  private destroySubject: Subject<void> = new Subject();

  // Forms
  selecaoForm = this.fb.group({
    tipoSelecao: ['hospede', Validators.required], // hospede ou cliente
    apartamentoId: [''],
    hospedeId: [''],
    clienteId: ['']
  });

  consumoForm = this.fb.group({
    itensConsumo: this.fb.array([]),
    observacoes: [''],
    tipoConsumo: ['frigobar', Validators.required], // frigobar ou restaurante
    formaPagamento: ['fiado', Validators.required] // fiado ou avista
  });

  pagamentoForm = this.fb.group({
    valorTotal: [0, Validators.required],
    valorPago: [0, [Validators.required, Validators.min(0.01)]],
    tipoPagamentoId: ['', Validators.required],
    observacoesPagamento: ['']
  });

  // Data
  apartamentos: any[] = [];
  hospedes: any[] = [];
  clientes: any[] = [];
  produtos: any[] = [];
  produtosFiltrados: any[] = [];
  tiposPagamento: any[] = [];
  hospedeAtual: any = null;
  clienteAtual: any = null;
  apartamentoAtual: any = null;

  // Estado
  numeroVenda: string = '';
  tipoSelecaoAtual: string = 'hospede';

  // Filtros e busca
  termoBusca: string = '';
  tipoConsumoSelecionado: string = 'frigobar';
  categoriaFiltro: string = '';

  // Estado
  carrinhoConsumo: any[] = [];
  totalConsumo: number = 0;
  showPagamento: boolean = false;
  modalProdutosAberta: boolean = false;

  constructor(
    private fb: FormBuilder
  ) {
  }

  ngOnInit(): void {
    this.gerarNumeroVenda();
    this.loadApartamentos();
    this.loadClientes();
    this.loadProdutos();
    this.loadTiposPagamento();
    this.setupFormSubscriptions();
    this.configurarFormaPagamentoPorTipo('hospede'); // Configuração inicial
  }

  ngOnDestroy(): void {
    this.destroySubject.next();
    this.destroySubject.complete();
  }

  private setupFormSubscriptions(): void {
    // Quando mudar tipo de seleção
    this.selecaoForm.get('tipoSelecao')?.valueChanges
      .pipe(takeUntil(this.destroySubject))
      .subscribe(tipo => {
        this.tipoSelecaoAtual = tipo;
        this.resetarSelecao();
        this.configurarFormaPagamentoPorTipo(tipo);
      });

    // Quando selecionar apartamento, carregar hóspedes
    this.selecaoForm.get('apartamentoId')?.valueChanges
      .pipe(takeUntil(this.destroySubject))
      .subscribe(apartamentoId => {
        if (apartamentoId && this.tipoSelecaoAtual === 'hospede') {
          this.loadHospedesPorApartamento(apartamentoId);
        }
      });

    // Quando selecionar hóspede
    this.selecaoForm.get('hospedeId')?.valueChanges
      .pipe(takeUntil(this.destroySubject))
      .subscribe(hospedeId => {
        if (hospedeId) {
          this.selecionarHospede(hospedeId);
        }
      });

    // Quando selecionar cliente
    this.selecaoForm.get('clienteId')?.valueChanges
      .pipe(takeUntil(this.destroySubject))
      .subscribe(clienteId => {
        if (clienteId) {
          this.selecionarCliente(clienteId);
        }
      });

    // Filtrar produtos por tipo
    this.consumoForm.get('tipoConsumo')?.valueChanges
      .pipe(takeUntil(this.destroySubject))
      .subscribe(tipo => {
        this.tipoConsumoSelecionado = tipo;
        this.filtrarProdutos();
      });
  }

  private loadApartamentos(): void {
    // Simulando dados - você deve implementar a chamada real para o serviço
    this.apartamentos = [
      { id: 1, numero: '101', tipoApartamento: 'Standard' },
      { id: 2, numero: '102', tipoApartamento: 'Deluxe' },
      { id: 3, numero: '201', tipoApartamento: 'Suite' }
    ];
  }

  private loadHospedesPorApartamento(apartamentoId: number): void {
    // Simulando dados - você deve implementar a chamada real para o serviço
    this.hospedes = [
      { id: 1, nome: 'João Silva', apartamentoId: apartamentoId },
      { id: 2, nome: 'Maria Santos', apartamentoId: apartamentoId }
    ];
    this.apartamentoAtual = this.apartamentos.find(apt => apt.id === apartamentoId);
  }

  private selecionarHospede(hospedeId: number): void {
    this.hospedeAtual = this.hospedes.find(h => h.id === hospedeId);
    this.clienteAtual = null; // Limpar cliente quando selecionar hóspede
  }

  private gerarNumeroVenda(): void {
    const agora = new Date();
    const timestamp = agora.getTime().toString().slice(-6);
    this.numeroVenda = `VND${timestamp}`;
  }

  private loadClientes(): void {
    // Simulando dados de clientes diversos (não hospedados)
    this.clientes = [
      { id: 1, nome: 'Cliente Particular A', telefone: '(11) 99999-1111', email: 'clienteA@email.com', tipo: 'Particular' },
      { id: 2, nome: 'Empresa XYZ Ltda', telefone: '(11) 99999-2222', email: 'contato@xyz.com', tipo: 'Empresarial' },
      { id: 3, nome: 'Cliente Particular B', telefone: '(11) 99999-3333', email: 'clienteB@email.com', tipo: 'Particular' },
      { id: 4, nome: 'Restaurante ABC', telefone: '(11) 99999-4444', email: 'abc@restaurante.com', tipo: 'Empresarial' }
    ];
  }

  private selecionarCliente(clienteId: number): void {
    this.clienteAtual = this.clientes.find(c => c.id === clienteId);
    this.hospedeAtual = null; // Limpar hóspede quando selecionar cliente
    this.apartamentoAtual = null; // Limpar apartamento quando selecionar cliente
  }

  private resetarSelecao(): void {
    this.hospedeAtual = null;
    this.clienteAtual = null;
    this.apartamentoAtual = null;
    this.hospedes = [];

    this.selecaoForm.patchValue({
      apartamentoId: '',
      hospedeId: '',
      clienteId: ''
    });

    // Resetar forma de pagamento baseado no tipo
    this.configurarFormaPagamentoPorTipo(this.tipoSelecaoAtual);
  }  // Getters para template
  get isTipoHospede(): boolean {
    return this.tipoSelecaoAtual === 'hospede';
  }

  get isTipoCliente(): boolean {
    return this.tipoSelecaoAtual === 'cliente';
  }

  get isSelecaoValida(): boolean {
    if (this.tipoSelecaoAtual === 'hospede') {
      return !!(this.hospedeAtual && this.apartamentoAtual);
    } else {
      return !!this.clienteAtual;
    }
  }

  get isFormaPagamentoDisabled(): boolean {
    return this.tipoSelecaoAtual === 'cliente';
  }

  private configurarFormaPagamentoPorTipo(tipo: string): void {
    if (tipo === 'cliente') {
      // Para clientes diversos, sempre pagamento à vista
      this.consumoForm.patchValue({ formaPagamento: 'avista' });
      this.consumoForm.get('formaPagamento')?.disable();
    } else {
      // Para hóspedes, habilitar escolha (padrão: fiado)
      this.consumoForm.get('formaPagamento')?.enable();
      this.consumoForm.patchValue({ formaPagamento: 'fiado' });
    }
  }

  private loadProdutos(): void {
    // Simulando dados - você deve implementar a chamada real para o serviço
    this.produtos = [
      { id: 1, nome: 'Água Mineral', preco: 150, categoria: 'frigobar', descricao: 'Água mineral 500ml' },
      { id: 2, nome: 'Refrigerante Cola', preco: 250, categoria: 'frigobar', descricao: 'Refrigerante 350ml' },
      { id: 3, nome: 'Sanduíche Natural', preco: 800, categoria: 'restaurante', descricao: 'Sanduíche natural de frango' },
      { id: 4, nome: 'Suco de Laranja', preco: 300, categoria: 'restaurante', descricao: 'Suco natural de laranja' },
      { id: 5, nome: 'Cerveja', preco: 400, categoria: 'frigobar', descricao: 'Cerveja 350ml' },
       { id: 6, nome: 'Fanta', preco: 250, categoria: 'frigobar', descricao: 'Refrigerante 350ml' },
        { id: 7, nome: 'Sumo de mucua', preco: 250, categoria: 'frigobar', descricao: 'Sumo de mucua' },
         { id: 8, nome: 'Agua tonica', preco: 250, categoria: 'frigobar', descricao: 'Agua tonica' },
         { id: 9, nome: 'Coca cola', preco: 250, categoria: 'frigobar', descricao: 'Refrigerante 350ml' },
      { id: 10, nome: 'Cerveja', preco: 400, categoria: 'frigobar', descricao: 'Cerveja 350ml' },
       { id: 11, nome: 'Fanta', preco: 250, categoria: 'frigobar', descricao: 'Refrigerante 350ml' },
        { id: 12, nome: 'Sumo de mucua', preco: 250, categoria: 'frigobar', descricao: 'Sumo de mucua' },
         { id: 13, nome: 'XL', preco: 250, categoria: 'frigobar', descricao: 'XL' },


          { id: 14, nome: 'Agua pequena', preco: 400, categoria: 'frigobar', descricao: 'Agua pequena' },
       { id: 15, nome: 'Sumol em lata', preco: 250, categoria: 'frigobar', descricao: 'Sumol em lata' },
        { id: 127, nome: 'Sumo de mucua', preco: 250, categoria: 'frigobar', descricao: 'Sumo de mucua' },
         { id: 13, nome: 'Agua tonica', preco: 250, categoria: 'frigobar', descricao: 'Agua tonica' },
      { id: 18, nome: 'Prato Executivo', preco: 1500, categoria: 'restaurante', descricao: 'Prato executivo completo' }
    ];
    this.filtrarProdutos();
  }

  private loadTiposPagamento(): void {
    this.tiposPagamento = [
      { id: 1, descricao: 'Dinheiro' },
      { id: 2, descricao: 'Cartão de Débito' },
      { id: 3, descricao: 'Cartão de Crédito' },
      { id: 4, descricao: 'Transferência' }
    ];
  }

  filtrarProdutos(): void {
    this.produtosFiltrados = this.produtos.filter(produto => {
      const matchTipo = produto.categoria?.toLowerCase().includes(this.tipoConsumoSelecionado.toLowerCase());
      const matchBusca = this.termoBusca ?
        produto.nome?.toLowerCase().includes(this.termoBusca.toLowerCase()) ||
        produto.descricao?.toLowerCase().includes(this.termoBusca.toLowerCase()) : true;
      const matchCategoria = this.categoriaFiltro ? produto.categoria === this.categoriaFiltro : true;

      return matchTipo && matchBusca && matchCategoria;
    });
  }

  adicionarProdutoCarrinho(produto: any): void {
    const itemExistente = this.carrinhoConsumo.find(item => item.produtoId === produto.id);

    if (itemExistente) {
      itemExistente.quantidade += 1;
      itemExistente.subtotal = itemExistente.quantidade * itemExistente.preco;
    } else {
      this.carrinhoConsumo.push({
        produtoId: produto.id,
        nomeProduto: produto.nome,
        preco: produto.preco,
        quantidade: 1,
        subtotal: produto.preco,
        categoria: produto.categoria
      });
    }

    this.calcularTotal();
  }

  removerProdutoCarrinho(index: number): void {
    this.carrinhoConsumo.splice(index, 1);
    this.calcularTotal();
  }

  alterarQuantidade(index: number, novaQuantidade: number): void {
    if (novaQuantidade <= 0) {
      this.removerProdutoCarrinho(index);
      return;
    }

    this.carrinhoConsumo[index].quantidade = novaQuantidade;
    this.carrinhoConsumo[index].subtotal = novaQuantidade * this.carrinhoConsumo[index].preco;
    this.calcularTotal();
  }

  private calcularTotal(): void {
    this.totalConsumo = this.carrinhoConsumo.reduce((total, item) => total + item.subtotal, 0);
    this.pagamentoForm.patchValue({ valorTotal: this.totalConsumo });
  }

  async finalizarConsumo(): Promise<void> {
    if (!this.validarSelecao()) return;
    if (this.carrinhoConsumo.length === 0) {
      this.showMessage('Atenção', 'Adicione pelo menos um produto ao consumo', 'warning');
      return;
    }

    const formaPagamento = this.consumoForm.get('formaPagamento')?.value;

    if (formaPagamento === 'avista') {
      this.showPagamento = true;
      $('#modalPagamento').modal('show');
    } else {
      await this.salvarConsumo(false);
    }
  }

  async salvarConsumo(isPagamentoAvista: boolean = false): Promise<void> {
    try {
      this.showLoadingView();

      const dadosConsumo = {
        numeroVenda: this.numeroVenda,
        tipoSelecao: this.tipoSelecaoAtual,
        apartamentoId: this.selecaoForm.get('apartamentoId')?.value,
        hospedeId: this.selecaoForm.get('hospedeId')?.value,
        clienteId: this.selecaoForm.get('clienteId')?.value,
        tipoConsumo: this.consumoForm.get('tipoConsumo')?.value,
        formaPagamento: this.consumoForm.get('formaPagamento')?.value,
        observacoes: this.consumoForm.get('observacoes')?.value,
        itens: this.carrinhoConsumo,
        valorTotal: this.totalConsumo,
        isPago: isPagamentoAvista,
        dadosPagamento: isPagamentoAvista ? this.pagamentoForm.value : null,
        cliente: this.clienteAtual,
        hospede: this.hospedeAtual,
        apartamento: this.apartamentoAtual
      };

      // Simular chamada de API
      setTimeout(async () => {
        if (isPagamentoAvista) {
          $('#modalPagamento').modal('hide');
        }

        await this.showMessage('Sucesso', `Venda ${this.numeroVenda} registrada com sucesso!`, 'success');
        await this.mostrarOpcoesFinalizacao(123); // ID simulado
        this.limparFormulario();
      }, 1000);

    } catch (error) {
      this.handleError(error);
    }
  }

  async processarPagamento(): Promise<void> {
    if (!this.pagamentoForm.valid) {
      this.showMessage('Atenção', 'Preencha todos os campos do pagamento', 'warning');
      return;
    }

    const valorPago = this.pagamentoForm.get('valorPago')?.value;
    if (valorPago < this.totalConsumo) {
      const confirmar = await this.confirmarPagamentoParcial(valorPago);
      if (!confirmar) return;
    }

    await this.salvarConsumo(true);
  }

  private async confirmarPagamentoParcial(valorPago: number): Promise<boolean> {
    const result = await Swal.fire({
      title: 'Pagamento Parcial',
      html: `
        <p>Valor do consumo: <strong>AOA ${this.totalConsumo.toFixed(2)}</strong></p>
        <p>Valor pago: <strong>AOA ${valorPago.toFixed(2)}</strong></p>
        <p>Valor restante: <strong>AOA ${(this.totalConsumo - valorPago).toFixed(2)}</strong></p>
        <br>
        <p>O valor restante será cobrado no checkout. Deseja continuar?</p>
      `,
      icon: 'question',
      showCancelButton: true,
      confirmButtonText: 'Sim, continuar',
      cancelButtonText: 'Cancelar'
    });

    return result.isConfirmed;
  }

  private async mostrarOpcoesFinalizacao(consumoId: number): Promise<void> {
    const result = await Swal.fire({
      title: 'Consumo Registrado!',
      text: 'O que deseja fazer agora?',
      icon: 'success',
      showCancelButton: true,
      showDenyButton: true,
      confirmButtonText: 'Imprimir Recibo',
      denyButtonText: 'Novo Consumo',
      cancelButtonText: 'Fechar'
    });

    if (result.isConfirmed) {
      await this.imprimirRecibo(consumoId);
    } else if (result.isDenied) {
      this.limparCarrinho();
    }
  }

  async imprimirRecibo(consumoId: number): Promise<void> {
    try {
      // Simular impressão
      this.showMessage('Info', 'Funcionalidade de impressão será implementada', 'info');
    } catch (error) {
      this.showMessage('Erro', 'Erro ao imprimir recibo', 'error');
    }
  }

  private validarSelecao(): boolean {
    if (this.tipoSelecaoAtual === 'hospede') {
      if (!this.hospedeAtual || !this.apartamentoAtual) {
        this.showMessage('Atenção', 'Selecione o apartamento e o hóspede', 'warning');
        return false;
      }
    } else {
      if (!this.clienteAtual) {
        this.showMessage('Atenção', 'Selecione um cliente', 'warning');
        return false;
      }
    }
    return true;
  }

   limparFormulario(): void {
    this.limparCarrinho();
    this.selecaoForm.reset({ tipoSelecao: 'hospede' }); // Manter padrão hóspede
    this.consumoForm.reset({ tipoConsumo: 'frigobar' });
    this.pagamentoForm.reset();
    this.showPagamento = false;
    this.hospedeAtual = null;
    this.clienteAtual = null;
    this.apartamentoAtual = null;
    this.hospedes = [];
    this.tipoSelecaoAtual = 'hospede';
    this.configurarFormaPagamentoPorTipo('hospede'); // Configurar forma de pagamento inicial
    this.gerarNumeroVenda(); // Gerar novo número para próxima venda
  }

  limparCarrinho(): void {
    this.carrinhoConsumo = [];
    this.totalConsumo = 0;
    this.pagamentoForm.patchValue({ valorTotal: 0 });
  }

  private handleError(error: any): void {
    console.error('Erro:', error);
    this.showMessage('Erro', 'Ocorreu um erro inesperado', 'error');
  }

  // Métodos auxiliares que substituem os do BasePage
  async showMessage(title: string, message: string, icon: SweetAlertIcon): Promise<any> {
    return Swal.fire({
      title,
      text: message,
      icon,
      confirmButtonText: 'OK'
    });
  }

  showLoadingView(): void {
    Swal.fire({
      title: 'Processando...',
      allowOutsideClick: false,
      didOpen: () => {
        Swal.showLoading();
      }
    });
  }

  // Métodos auxiliares para template
  getCategorias(): string[] {
    const categorias = [...new Set(this.produtos.map(p => p.categoria))];
    return categorias.filter(Boolean);
  }

  onBuscaProduto(termo: string): void {
    this.termoBusca = termo;
    this.filtrarProdutos();
  }

  onFiltroCategoria(categoria: string): void {
    this.categoriaFiltro = categoria;
    this.filtrarProdutos();
  }

  // Métodos para controlar a modal de produtos
  abrirModalProdutos(): void {
    this.modalProdutosAberta = true;
    // Adiciona classe ao body para prevenir scroll
    document.body.classList.add('modal-open');
  }

  fecharModalProdutos(): void {
    this.modalProdutosAberta = false;
    // Remove classe do body
    document.body.classList.remove('modal-open');
  }

  // Método para calcular quantidade total de produtos
  getTotalQuantidade(): number {
    return this.carrinhoConsumo.reduce((total, item) => total + item.quantidade, 0);
  }
}
