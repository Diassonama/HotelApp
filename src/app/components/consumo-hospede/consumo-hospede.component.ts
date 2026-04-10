import { Component, OnInit, OnDestroy } from '@angular/core';
import { FormBuilder, Validators } from '@angular/forms';
import { Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';
import Swal, { SweetAlertIcon } from 'sweetalert2';
import { TurmaService } from 'app/core/services/turma.service';
import { TipoPagamentosService } from 'app/core/services/tipo-pagamentos.service';
import { CaixaService } from 'app/core/services/caixa.service';
import { PedidoService } from 'app/core/services/pedido.service';
import { PontoVendaService } from 'app/core/services/ponto-venda.service';
import { ClienteService } from 'app/core/services/cliente.service';
import { ApiService } from 'app/core/services/api/api.service';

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
    tipoConsumo: ['frigobar', Validators.required],
    formaPagamento: ['fiado', Validators.required],
    tipoPagamentoId: ['']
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

  // Filtro + paginação da combobox de clientes
  filtroCliente: string = '';
  paginaCliente: number = 1;
  readonly itensPorPaginaCliente = 15;

  get clientesFiltrados(): any[] {
    if (!this.filtroCliente) return this.clientes;
    const termo = this.filtroCliente.toLowerCase();
    return this.clientes.filter(c =>
      c.nome?.toLowerCase().includes(termo) ||
      c.nif?.toLowerCase().includes(termo) ||
      c.telefone?.toLowerCase().includes(termo)
    );
  }

  get clientesPaginados(): any[] {
    const inicio = (this.paginaCliente - 1) * this.itensPorPaginaCliente;
    const pagina = this.clientesFiltrados.slice(inicio, inicio + this.itensPorPaginaCliente);
    // Always include the selected client so mat-select displays its label
    const selectedId = this.selecaoForm?.get('clienteId')?.value;
    if (selectedId) {
      const sel = this.clientes.find((c: any) => c.id == selectedId);
      if (sel && !pagina.find((c: any) => c.id == selectedId)) {
        return [sel, ...pagina];
      }
    }
    return pagina;
  }

  get totalPaginasCliente(): number {
    return Math.ceil(this.clientesFiltrados.length / this.itensPorPaginaCliente);
  }

  onFiltroClienteChange(): void {
    this.paginaCliente = 1;
  }

  proximaPaginaCliente(event: Event): void {
    event.stopPropagation();
    if (this.paginaCliente < this.totalPaginasCliente) this.paginaCliente++;
  }

  anteriorPaginaCliente(event: Event): void {
    event.stopPropagation();
    if (this.paginaCliente > 1) this.paginaCliente--;
  }

  onComboClienteFechada(): void {
    this.filtroCliente = '';
    this.paginaCliente = 1;
  }

  // Estado
  carrinhoConsumo: any[] = [];
  totalConsumo: number = 0;
  showPagamento: boolean = false;
  modalProdutosAberta: boolean = false;
  caixaAtual: any = null;
  pontosVenda: any[] = [];
  pontoVendaAtual: any = null;
  tiposProduto: any[] = [];
  isLoading: boolean = false;

  constructor(
    private fb: FormBuilder,
    private turmaService: TurmaService,
    private tipoPagamentosService: TipoPagamentosService,
    private caixaService: CaixaService,
    private pedidoService: PedidoService,
    private pontoVendaService: PontoVendaService,
    private clienteService: ClienteService,
    private api: ApiService
  ) {
  }

  ngOnInit(): void {
    this.gerarNumeroVenda();
    this.loadApartamentos();
    this.loadClientes();
    this.loadTiposProduto();
    this.loadPontosVenda();
    this.loadTiposPagamento();
    this.loadCaixaAtual();
    this.setupFormSubscriptions();
    this.configurarFormaPagamentoPorTipo('hospede');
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

    // Filtrar produtos por tipo → recarrega do ponto de venda correspondente
    this.consumoForm.get('tipoConsumo')?.valueChanges
      .pipe(takeUntil(this.destroySubject))
      .subscribe(tipo => {
        this.tipoConsumoSelecionado = tipo;
        this.selecionarPontoVendaPorTipo(tipo);
      });
  }

  private loadApartamentos(): void {
    this.turmaService.ocupados({}).subscribe(
      (res: any) => {
        this.apartamentos = res?.data || res || [];
      },
      (err: any) => console.error('Erro ao carregar apartamentos ocupados:', err)
    );
  }

  private loadHospedesPorApartamento(apartamentoId: any): void {
    const apt = this.apartamentos.find((a: any) => a.id == apartamentoId);
    if (!apt) return;

    this.apartamentoAtual = {
      id: apt.id,
      numero: apt.codigo,
      tipoApartamento: apt.tipoApartamentos?.descricao || ''
    };

    const checkins = apt.checkins;
    if (checkins) {
      const hospedes = checkins.hospedes || [];
      this.hospedes = hospedes.map((h: any) => ({
        id: h.id,
        nome: h.clientes?.nome || h.nome || 'Hóspede',
        checkinId: checkins.id
      }));
    } else {
      this.hospedes = [];
    }
  }

  private selecionarHospede(hospedeId: any): void {
    this.hospedeAtual = this.hospedes.find(h => h.id == hospedeId) || null;
    this.clienteAtual = null;
  }

  private gerarNumeroVenda(): void {
    const agora = new Date();
    const timestamp = agora.getTime().toString().slice(-6);
    this.numeroVenda = `VND${timestamp}`;
  }

  private loadClientes(): void {
    this.clienteService.loadAll({}).subscribe(
      (res: any) => {
        this.clientes = res?.data || res || [];
      },
      (err: any) => console.error('Erro ao carregar clientes:', err)
    );
  }

  private selecionarCliente(clienteId: any): void {
    this.clienteAtual = this.clientes.find(c => c.id == clienteId) || null;
    this.hospedeAtual = null;
    this.apartamentoAtual = null;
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

  private loadPontosVenda(): void {
    this.pontoVendaService.loadAll().subscribe(
      (res: any) => {
        this.pontosVenda = res?.data || res || [];
        // Set initial ponto de venda for default tipoConsumo (frigobar)
        this.selecionarPontoVendaPorTipo(this.tipoConsumoSelecionado);
      },
      (err: any) => console.error('Erro ao carregar pontos de venda:', err)
    );
  }

  private selecionarPontoVendaPorTipo(tipo: string): void {
    const pv = this.pontosVenda.find((p: any) =>
      p.tipo?.toLowerCase().includes(tipo.toLowerCase()) ||
      p.nome?.toLowerCase().includes(tipo.toLowerCase())
    );
    this.pontoVendaAtual = pv || null;
    if (pv) {
      this.loadProdutosPorPontoVenda(pv.id);
    } else {
      // Fallback: load all products filtered by tipo
      this.loadProdutosFallback(tipo);
    }
  }

  private loadProdutosPorPontoVenda(pontoVendaId: number): void {
    this.pontoVendaService.loadProdutos(pontoVendaId).subscribe(
      (res: any) => {
        this.produtos = this.normalizarProdutos(res?.data || res || []);
        this.filtrarProdutos();
      },
      (err: any) => console.error('Erro ao carregar produtos:', err)
    );
  }

  private loadProdutosFallback(tipo: string): void {
    this.api.get('/Produto', { categoria: tipo }).subscribe(
      (res: any) => {
        this.produtos = this.normalizarProdutos(res?.data || res || []);
        this.filtrarProdutos();
      },
      (err: any) => console.error('Erro ao carregar produtos:', err)
    );
  }

  private loadTiposProduto(): void {
    this.api.get('/ProductType', {}).subscribe(
      (res: any) => {
        this.tiposProduto = res?.data || res || [];
        // Re-normalise already loaded products with type names
        if (this.produtos.length) {
          this.produtos = this.normalizarProdutos(this.produtos);
          this.filtrarProdutos();
        }
      },
      (err: any) => console.error('Erro ao carregar tipos de produto:', err)
    );
  }

  private normalizarProdutos(lista: any[]): any[] {
    return lista.map(p => {
      const tipo = this.tiposProduto.find((t: any) => t.code === p.productTypeCode);
      return {
        ...p,
        preco: p.precoCIva ?? p.preco ?? 0,
        categoria: tipo?.descricao || tipo?.nome || p.productTypeCode || p.categoria || ''
      };
    });
  }

  private loadTiposPagamento(): void {
    this.tipoPagamentosService.loadAll({}).subscribe(
      (res: any) => {
        this.tiposPagamento = res?.data || res || [];
      },
      (err: any) => console.error('Erro ao carregar tipos de pagamento:', err)
    );
  }

  private loadCaixaAtual(): void {
    this.caixaService.caixaAtual({}).subscribe(
      (res: any) => {
        this.caixaAtual = res?.data || res || null;
      },
      (err: any) => console.error('Erro ao carregar caixa atual:', err)
    );
  }

  filtrarProdutos(): void {
    this.produtosFiltrados = this.produtos.filter(produto => {
      if (!this.termoBusca) return true;
      return produto.nome?.toLowerCase().includes(this.termoBusca.toLowerCase()) ||
             produto.descricao?.toLowerCase().includes(this.termoBusca.toLowerCase());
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
        preco: produto.preco ?? produto.precoCIva ?? 0,
        quantidade: 1,
        subtotal: produto.preco ?? produto.precoCIva ?? 0,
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
    this.showLoadingView();

    const payload: any = {
      idCaixa: this.caixaAtual?.id || null,
      idCheckin: this.hospedeAtual?.checkinId || null,
      hospedeId: this.hospedeAtual?.id || null,
      clienteId: this.clienteAtual?.id || null,
      pontoVendaId: this.pontoVendaAtual?.id || null,
      observacao: this.consumoForm.get('observacoes')?.value || '',
      itens: this.carrinhoConsumo.map(item => ({
        produtoId: item.produtoId,
        nomeProduto: item.nomeProduto,
        precoUnitario: item.preco,
        quantidade: item.quantidade,
        observacao: '',
        categoria: this.tipoConsumoSelecionado
      }))
    };

    this.pedidoService.create(payload).subscribe(
      async (res: any) => {
        const pedidoId = res?.data?.id || res?.id;

        if (isPagamentoAvista && pedidoId) {
          const pagBody = {
            tipoPagamentoId: this.pagamentoForm.get('tipoPagamentoId')?.value || this.consumoForm.get('tipoPagamentoId')?.value,
            valorPago: this.pagamentoForm.get('valorPago')?.value,
            observacao: this.pagamentoForm.get('observacoesPagamento')?.value || ''
          };
          this.pedidoService.confirmarPagamento(pedidoId, pagBody).subscribe(
            async () => {
              $('#modalPagamento').modal('hide');
              await this.showMessage('Sucesso', `Pedido ${this.numeroVenda} registrado e pago com sucesso!`, 'success');
              await this.mostrarOpcoesFinalizacao(pedidoId);
              this.limparFormulario();
            },
            async (err: any) => {
              console.error('Erro ao confirmar pagamento:', err);
              await this.showMessage('Atenção', 'Pedido criado mas erro ao confirmar pagamento.', 'warning');
              this.limparFormulario();
            }
          );
        } else {
          await this.showMessage('Sucesso', `Pedido ${this.numeroVenda} registrado com sucesso!`, 'success');
          await this.mostrarOpcoesFinalizacao(pedidoId);
          this.limparFormulario();
        }
      },
      async (err: any) => {
        console.error('Erro ao criar pedido:', err);
        const msg = err?.error?.message || err?.error?.Errors?.[0] || 'Erro ao registrar pedido.';
        await this.showMessage('Erro', msg, 'error');
      }
    );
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
