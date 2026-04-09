import { Component, OnInit, Injector } from '@angular/core';
import { BasePage } from '@shared/base-page';
import { RestaurantService } from '@service/index';
import {  Mesa, Produto, Venda, ItemPedido } from '@service/restaurant.service';

@Component({
  selector: 'app-venda-restaurante',
  templateUrl: './venda-restaurante.component.html',
  styleUrls: ['./venda-restaurante.component.scss']
})
export class VendaRestauranteComponent extends BasePage implements OnInit {
  [x: string]: any;
  // Dados principais
  mesas: Mesa[] = [];
  produtos: Produto[] = [];
  produtosPorCategoria: {categoria: string, produtos: Produto[]}[] = [];

  // Estado da venda
  mesaSelecionada: Mesa | null = null;
  vendaAtual: Venda | null = null;
  itensCarrinho: ItemPedido[] = [];

  // UI State
  viewMode: 'mesas' | 'produtos' | 'carrinho' = 'mesas';
  categoriaSelecionada: string = '';
  filtroCategoria: string = '';
  searchTerm: string = '';

  // Totais
  subtotal: number = 0;
  desconto: number = 0;
  taxa: number = 10; // 10% taxa de serviço
  total: number = 0;

  // Loading states
  carregandoMesas = false;
  carregandoProdutos = false;
  processandoVenda = false;

  constructor(
    injector: Injector,
    private restaurantService: RestaurantService
  ) {
    super(injector);
  }

  ngOnInit(): void {
    this.carregarDados();
  }

  private carregarDados(): void {
    this.carregarMesas();
    this.carregarProdutos();
  }

  private carregarMesas(): void {
    this.carregandoMesas = true;
    this.restaurantService.getMesas().subscribe({
      next: (mesas) => {
        this.mesas = mesas;
        console.log('Mesas carregadas:', mesas.length);
      },
      error: (error) => {
        console.error('Erro ao carregar mesas:', error);
        this.showMessage('Erro', 'Não foi possível carregar as mesas', 'error');
      },
      complete: () => {
        this.carregandoMesas = false;
      }
    });
  }

  private carregarProdutos(): void {
    this.carregandoProdutos = true;
    this.restaurantService.getProdutosPorCategoria().subscribe({
      next: (dados) => {
        this.produtosPorCategoria = dados;
        this.produtos = this.extrairProdutosDasCategorias(dados);

        if (dados.length > 0) {
          this.categoriaSelecionada = dados[0].categoria;
        }
        console.log('Produtos carregados:', this.produtos.length);
      },
      error: (error) => {
        console.error('Erro ao carregar produtos:', error);
        this.showMessage('Erro', 'Não foi possível carregar os produtos', 'error');
      },
      complete: () => {
        this.carregandoProdutos = false;
      }
    });
  }

  /**
   * Extrai todos os produtos de suas respectivas categorias em um array único
   * @param categorias Array de categorias contendo produtos
   * @returns Array único com todos os produtos
   */
  private extrairProdutosDasCategorias(categorias: {categoria: string, produtos: Produto[]}[]): Produto[] {
    return categorias.reduce((accumulator: Produto[], categoria) => {
      return accumulator.concat(categoria.produtos);
    }, []);
  }

  // Métodos de Mesa
  selecionarMesa(mesa: Mesa): void {
    if (mesa.status === 'livre') {
      this.ocuparMesa(mesa);
    } else if (mesa.status === 'ocupada' || mesa.status === 'conta') {
      this.mesaSelecionada = mesa;
      this.viewMode = 'produtos';
      this.carregarVendaMesa(mesa);
    }
  }

  private ocuparMesa(mesa: Mesa): void {
    this.restaurantService.ocuparMesa(mesa.id, 'Garçom Atual').subscribe({
      next: (sucesso) => {
        if (sucesso) {
          mesa.status = 'ocupada';
          mesa.garcom = 'Garçom Atual';
          mesa.horaAbertura = new Date();
          mesa.totalConta = 0;
          this.mesaSelecionada = mesa;
          this.viewMode = 'produtos';
          this.iniciarNovaVenda(mesa);
        }
      },
      error: (error) => {
        console.error('Erro ao ocupar mesa:', error);
        this.showMessage('Erro', 'Não foi possível ocupar a mesa', 'error');
      }
    });
  }

  private iniciarNovaVenda(mesa: Mesa): void {
    this.vendaAtual = {
      id: 0,
      mesa: mesa,
      itens: [],
      subtotal: 0,
      desconto: 0,
      taxa: this.taxa,
      total: 0,
      status: 'aberta',
      dataAbertura: new Date(),
      garcom: mesa.garcom || 'Sistema'
    };
    this.itensCarrinho = [];
    this.calcularTotais();
  }

  private carregarVendaMesa(mesa: Mesa): void {
    // Carregar rascunho existente se houver
    this.carregarRascunho(mesa.id);
    this.iniciarNovaVenda(mesa);
  }

  voltarParaMesas(): void {
    this.viewMode = 'mesas';
    this.mesaSelecionada = null;
  }

  // Métodos de Produtos
  /**
   * Obtém produtos por categoria específica
   * @param nomeCategoria Nome da categoria desejada
   * @returns Array de produtos da categoria
   */
  getProdutosPorCategoria(nomeCategoria: string): Produto[] {
    const categoria = this.produtosPorCategoria.find(cat => cat.categoria === nomeCategoria);
    return categoria ? categoria.produtos : [];
  }

  /**
   * Verifica se existe produtos disponíveis em uma categoria
   * @param nomeCategoria Nome da categoria
   * @returns true se existem produtos disponíveis
   */
  hasProductosDisponiveis(nomeCategoria: string): boolean {
    const produtos = this.getProdutosPorCategoria(nomeCategoria);
    return produtos.some(produto => produto.disponivel);
  }

  /**
   * Obtém estatísticas dos produtos
   * @returns Objeto com estatísticas
   */
  getEstatisticasProdutos(): {total: number, disponiveis: number, categorias: number} {
    return {
      total: this.produtos.length,
      disponiveis: this.produtos.filter(p => p.disponivel).length,
      categorias: this.produtosPorCategoria.length
    };
  }

  /**
   * Método melhorado para obter produtos filtrados com cache
   */
  private produtosFiltradosCache: Produto[] | null = null;
  private ultimoFiltro: string = '';
  private ultimaCategoria: string = '';

  getProdutosFiltrados(): Produto[] {
    // Verificar se o cache é válido
    const filtroAtual = `${this.searchTerm}_${this.categoriaSelecionada}`;
    if (this.produtosFiltradosCache &&
        this.ultimoFiltro === this.searchTerm &&
        this.ultimaCategoria === this.categoriaSelecionada) {
      return this.produtosFiltradosCache;
    }

    let produtosFiltrados = this.produtos.filter(produto => produto.disponivel);

    // Filtro por categoria
    if (this.categoriaSelecionada) {
      produtosFiltrados = produtosFiltrados.filter(p => p.categoria === this.categoriaSelecionada);
    }

    // Filtro por termo de busca
    if (this.searchTerm) {
      const termo = this.searchTerm.toLowerCase().trim();
      produtosFiltrados = produtosFiltrados.filter(p =>
        p.nome.toLowerCase().includes(termo) ||
        p.descricao.toLowerCase().includes(termo) ||
        p.categoria.toLowerCase().includes(termo)
      );
    }

    // Atualizar cache
    this.produtosFiltradosCache = produtosFiltrados;
    this.ultimoFiltro = this.searchTerm;
    this.ultimaCategoria = this.categoriaSelecionada;

    return produtosFiltrados;
  }

  /**
   * Limpar cache quando dados mudam
   */
  private limparCacheProdutos(): void {
    this.produtosFiltradosCache = null;
    this.ultimoFiltro = '';
    this.ultimaCategoria = '';
  }

  /**
   * Método para buscar produto por ID com performance otimizada
   * @param id ID do produto
   * @returns Produto encontrado ou undefined
   */
  getProdutoPorId(id: number): Produto | undefined {
    return this.produtos.find(produto => produto.id === id);
  }

  adicionarProduto(produto: Produto): void {
    const itemExistente = this.itensCarrinho.find(item => item.produto.id === produto.id);

    if (itemExistente) {
      itemExistente.quantidade++;
    } else {
      const novoItem: ItemPedido = {
        id: this.itensCarrinho.length + 1,
        produto: produto,
        quantidade: 1,
        preco: produto.preco,
        status: 'pendente'
      };
      this.itensCarrinho.push(novoItem);
    }

    this.calcularTotais();
    this.atualizarTotalMesa();
    this.salvarRascunho(); // Auto-save

    // Feedback visual
    this.showMessage('Sucesso', `${produto.nome} adicionado ao pedido`, 'success');
  }

  // Métodos do Carrinho
  verCarrinho(): void {
    this.viewMode = 'carrinho';
  }

  voltarParaProdutos(): void {
    this.viewMode = 'produtos';
  }

  alterarQuantidade(item: ItemPedido, novaQuantidade: number): void {
    if (novaQuantidade <= 0) {
      this.removerItem(item);
      return;
    }

    item.quantidade = novaQuantidade;
    this.calcularTotais();
    this.atualizarTotalMesa();
    this.salvarRascunho(); // Auto-save
  }

  removerItem(item: ItemPedido): void {
    const index = this.itensCarrinho.findIndex(i => i.id === item.id);
    if (index > -1) {
      this.itensCarrinho.splice(index, 1);
      this.calcularTotais();
      this.atualizarTotalMesa();
      this.salvarRascunho(); // Auto-save
    }
  }

  private calcularTotais(): void {
    this.subtotal = this.itensCarrinho.reduce((total, item) => total + (item.produto.preco * item.quantidade), 0);
    const taxaValor = this.subtotal * (this.taxa / 100);
    this.total = this.subtotal + taxaValor - this.desconto;

    if (this.vendaAtual) {
      this.vendaAtual.subtotal = this.subtotal;
      this.vendaAtual.desconto = this.desconto;
      this.vendaAtual.total = this.total;
      this.vendaAtual.itens = [...this.itensCarrinho];
    }
  }

  private atualizarTotalMesa(): void {
    if (this.mesaSelecionada) {
      this.restaurantService.atualizarTotalMesa(this.mesaSelecionada.id, this.total).subscribe();
      this.mesaSelecionada.totalConta = this.total;
    }
  }

  aplicarDesconto(event: any): void {
    const valorDesconto = parseFloat(event.target.value) || 0;
    this.desconto = valorDesconto;
    this.calcularTotais();
    this.atualizarTotalMesa();
    this.salvarRascunho(); // Auto-save
  }

  // Métodos de Finalização
  finalizarVenda(): void {
    if (!this.vendaAtual || this.itensCarrinho.length === 0) {
      this.showMessage('Aviso', 'Adicione produtos ao pedido antes de finalizar', 'warning');
      return;
    }

    this.showMessageWithConfirm(
      'Finalizar Venda',
      `Finalizar venda da Mesa ${this.mesaSelecionada?.numero}?\nTotal: €${this.total.toFixed(2)}`,
      'question'
    ).then((result) => {
      if (result.isConfirmed) {
        this.processarFinalizacao();
      }
    });
  }

  private processarFinalizacao(): void {
    this.processandoVenda = true;

    if (this.vendaAtual) {
      this.restaurantService.finalizarVenda(this.vendaAtual.id, 'Dinheiro').subscribe({
        next: (sucesso) => {
          if (sucesso) {
            this.showMessage('Sucesso', 'Venda finalizada com sucesso!', 'success');
            this.imprimirConta();
            this.liberarMesa();
          }
        },
        error: (error) => {
          console.error('Erro ao finalizar venda:', error);
          this.showMessage('Erro', 'Erro ao finalizar venda', 'error');
        },
        complete: () => {
          this.processandoVenda = false;
        }
      });
    }
  }

  imprimirConta(): void {
    if (!this.vendaAtual || !this.mesaSelecionada) return;

    const conteudoImpressao = this.gerarConteudoFatura();

    const janelaImpressao = window.open('', '_blank');
    if (janelaImpressao) {
      janelaImpressao.document.write(conteudoImpressao);
      janelaImpressao.document.close();
      janelaImpressao.print();
    }
  }

  private gerarConteudoFatura(): string {
    const agora = new Date();

    return `
      <!DOCTYPE html>
      <html>
      <head>
        <title>Fatura - Mesa ${this.mesaSelecionada?.numero}</title>
        <style>
          body { font-family: Arial, sans-serif; margin: 20px; }
          .header { text-align: center; margin-bottom: 20px; }
          .mesa-info { margin-bottom: 15px; }
          table { width: 100%; border-collapse: collapse; margin-bottom: 15px; }
          th, td { padding: 8px; text-align: left; border-bottom: 1px solid #ddd; }
          th { background-color: #f2f2f2; }
          .total-section { margin-top: 15px; padding-top: 15px; border-top: 2px solid #333; }
          .total-line { display: flex; justify-content: space-between; margin: 5px 0; }
          .total-final { font-weight: bold; font-size: 1.2em; }
        </style>
      </head>
      <body>
        <div class="header">
          <h2>Hotel Restaurant</h2>
          <p>Fatura de Venda</p>
        </div>

        <div class="mesa-info">
          <p><strong>Mesa:</strong> ${this.mesaSelecionada?.numero}</p>
          <p><strong>Garçom:</strong> ${this.mesaSelecionada?.garcom}</p>
          <p><strong>Data:</strong> ${agora.toLocaleDateString('pt-PT')}</p>
          <p><strong>Hora:</strong> ${agora.toLocaleTimeString('pt-PT')}</p>
        </div>

        <table>
          <thead>
            <tr>
              <th>Item</th>
              <th>Qtd</th>
              <th>Preço Unit.</th>
              <th>Total</th>
            </tr>
          </thead>
          <tbody>
            ${this.itensCarrinho.map(item => `
              <tr>
                <td>${item.produto.nome}</td>
                <td>${item.quantidade}</td>
                <td>€${item.produto.preco.toFixed(2)}</td>
                <td>€${(item.produto.preco * item.quantidade).toFixed(2)}</td>
              </tr>
            `).join('')}
          </tbody>
        </table>

        <div class="total-section">
          <div class="total-line">
            <span>Subtotal:</span>
            <span>€${this.subtotal.toFixed(2)}</span>
          </div>
          <div class="total-line">
            <span>Taxa de Serviço (${this.taxa}%):</span>
            <span>€${(this.subtotal * this.taxa / 100).toFixed(2)}</span>
          </div>
          ${this.desconto > 0 ? `
          <div class="total-line">
            <span>Desconto:</span>
            <span>-€${this.desconto.toFixed(2)}</span>
          </div>
          ` : ''}
          <div class="total-line total-final">
            <span>TOTAL:</span>
            <span>€${this.total.toFixed(2)}</span>
          </div>
        </div>

        <div style="text-align: center; margin-top: 30px;">
          <p>Obrigado pela sua visita!</p>
          <p>Volte sempre!</p>
        </div>
      </body>
      </html>
    `;
  }

  private liberarMesa(): void {
    if (this.mesaSelecionada) {
      this.limparRascunho(this.mesaSelecionada.id); // Limpar rascunho

      this.restaurantService.liberarMesa(this.mesaSelecionada.id).subscribe({
        next: (sucesso) => {
          if (sucesso && this.mesaSelecionada) {
            this.mesaSelecionada.status = 'livre';
            this.mesaSelecionada.garcom = undefined;
            this.mesaSelecionada.horaAbertura = undefined;
            this.mesaSelecionada.totalConta = undefined;

            // Limpar estado
            this.mesaSelecionada = null;
            this.vendaAtual = null;
            this.itensCarrinho = [];
            this.viewMode = 'mesas';

            // Recarregar mesas
            this.carregarMesas();
          }
        }
      });
    }
  }

  cancelarVenda(): void {
    this.showMessageWithConfirm(
      'Cancelar Venda',
      'Tem certeza que deseja cancelar esta venda? Todos os itens serão perdidos.',
      'warning'
    ).then((result) => {
      if (result.isConfirmed) {
        this.liberarMesa();
      }
    });
  }

  // Métodos utilitários
  getMesaStatusClass(status: string): string {
    switch (status) {
      case 'livre': return 'mesa-livre';
      case 'ocupada': return 'mesa-ocupada';
      case 'reservada': return 'mesa-reservada';
      case 'conta': return 'mesa-conta';
      default: return '';
    }
  }

  getMesaStatusText(status: string): string {
    switch (status) {
      case 'livre': return 'Livre';
      case 'ocupada': return 'Ocupada';
      case 'reservada': return 'Reservada';
      case 'conta': return 'Conta';
      default: return status;
    }
  }

  getTotalItens(): number {
    return this.itensCarrinho.reduce((total, item) => total + item.quantidade, 0);
  }

  getTempoMesa(): string {
    if (!this.mesaSelecionada?.horaAbertura) return '';

    const agora = new Date();
    const abertura = new Date(this.mesaSelecionada.horaAbertura);
    const diffMs = agora.getTime() - abertura.getTime();
    const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
    const diffMinutes = Math.floor((diffMs % (1000 * 60 * 60)) / (1000 * 60));

    return `${diffHours.toString().padStart(2, '0')}:${diffMinutes.toString().padStart(2, '0')}`;
  }

  // Métodos TrackBy para performance
  trackByItemId(index: number, item: ItemPedido): number {
    return item.id;
  }

  trackByMesaId(index: number, mesa: Mesa): number {
    return mesa.id;
  }

  trackByProdutoId(index: number, produto: Produto): number {
    return produto.id;
  }

  // Métodos de Rascunho
  salvarRascunho(): void {
    if (this.vendaAtual && this.mesaSelecionada) {
      const rascunho = {
        mesaId: this.mesaSelecionada.id,
        itens: this.itensCarrinho,
        subtotal: this.subtotal,
        desconto: this.desconto,
        total: this.total,
        dataUltimaAtualizacao: new Date()
      };

      localStorage.setItem(`venda_mesa_${this.mesaSelecionada.id}`, JSON.stringify(rascunho));
    }
  }

  carregarRascunho(mesaId: number): void {
    const rascunhoSalvo = localStorage.getItem(`venda_mesa_${mesaId}`);
    if (rascunhoSalvo) {
      try {
        const rascunho = JSON.parse(rascunhoSalvo);
        this.itensCarrinho = rascunho.itens || [];
        this.subtotal = rascunho.subtotal || 0;
        this.desconto = rascunho.desconto || 0;
        this.total = rascunho.total || 0;
        this.calcularTotais();

        if (this.itensCarrinho.length > 0) {
          this.showMessage('Info', 'Rascunho anterior carregado', 'info');
        }
      } catch (error) {
        console.error('Erro ao carregar rascunho:', error);
      }
    }
  }

  limparRascunho(mesaId: number): void {
    localStorage.removeItem(`venda_mesa_${mesaId}`);
  }
}
