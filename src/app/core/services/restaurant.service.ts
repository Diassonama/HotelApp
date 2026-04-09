import { Injectable } from '@angular/core';
import { Observable, of } from 'rxjs';
import { delay } from 'rxjs/operators';

// Interfaces/Models
export interface Mesa {
  id: number;
  numero: string;
  capacidade: number;
  status: 'livre' | 'ocupada' | 'reservada' | 'conta';
  garcom?: string;
  horaAbertura?: Date;
  totalConta?: number;
}

export interface Produto {
  id: number;
  nome: string;
  descricao: string;
  preco: number;
  categoria: string;
  imagem?: string;
  disponivel: boolean;
  tempoPreparacao?: number; // em minutos
}

export interface ItemPedido {
  id: number;
  produto: Produto;
  quantidade: number;
  preco: number;
  observacoes?: string;
  status: 'pendente' | 'preparando' | 'pronto' | 'entregue';
}

export interface Venda {
  id: number;
  mesa: Mesa;
  itens: ItemPedido[];
  subtotal: number;
  desconto: number;
  taxa: number;
  total: number;
  status: 'aberta' | 'fechada' | 'cancelada';
  dataAbertura: Date;
  dataFechamento?: Date;
  garcom: string;
  formaPagamento?: string;
}



@Injectable({
  providedIn: 'root'
})
export class RestaurantService {
  private mesas: Mesa[] = [
    { id: 1, numero: '01', capacidade: 4, status: 'livre' },
    { id: 2, numero: '02', capacidade: 2, status: 'ocupada', garcom: 'João Silva', horaAbertura: new Date(), totalConta: 45.50 },
    { id: 3, numero: '03', capacidade: 6, status: 'livre' },
    { id: 4, numero: '04', capacidade: 4, status: 'conta', garcom: 'Maria Santos', totalConta: 78.90 },
    { id: 5, numero: '05', capacidade: 8, status: 'reservada' },
    { id: 6, numero: '06', capacidade: 2, status: 'livre' },
    { id: 7, numero: '07', capacidade: 4, status: 'ocupada', garcom: 'Pedro Costa', horaAbertura: new Date(), totalConta: 32.20 },
    { id: 8, numero: '08', capacidade: 10, status: 'livre' }
  ];

  private produtos: Produto[] = [
    // Entradas
    { id: 1, nome: 'Bruschetta', descricao: 'Pão torrado com tomate, manjericão e queijo', preco: 12.50, categoria: 'Entradas', disponivel: true, tempoPreparacao: 10 },
    { id: 2, nome: 'Carpaccio', descricao: 'Fatias de carne crua com rúcula e parmesão', preco: 18.90, categoria: 'Entradas', disponivel: true, tempoPreparacao: 5 },
    { id: 3, nome: 'Camarão Grelhado', descricao: 'Camarões grelhados com alho e ervas', preco: 25.00, categoria: 'Entradas', disponivel: true, tempoPreparacao: 15 },

    // Pratos Principais
    { id: 4, nome: 'Risotto de Cogumelos', descricao: 'Arroz cremoso com cogumelos variados', preco: 28.50, categoria: 'Pratos Principais', disponivel: true, tempoPreparacao: 25 },
    { id: 5, nome: 'Salmão Grelhado', descricao: 'Salmão grelhado com legumes salteados', preco: 35.90, categoria: 'Pratos Principais', disponivel: true, tempoPreparacao: 20 },
    { id: 6, nome: 'Frango à Parmegiana', descricao: 'Frango empanado com molho e queijo', preco: 24.90, categoria: 'Pratos Principais', disponivel: true, tempoPreparacao: 30 },
    { id: 7, nome: 'Lasanha Bolonhesa', descricao: 'Lasanha tradicional com molho bolonhesa', preco: 22.50, categoria: 'Pratos Principais', disponivel: true, tempoPreparacao: 35 },
    { id: 8, nome: 'Picanha Grelhada', descricao: 'Picanha grelhada com batatas rústicas', preco: 42.00, categoria: 'Pratos Principais', disponivel: true, tempoPreparacao: 25 },

    // Bebidas
    { id: 9, nome: 'Água Mineral', descricao: 'Água mineral sem gás 500ml', preco: 3.50, categoria: 'Bebidas', disponivel: true, tempoPreparacao: 1 },
    { id: 10, nome: 'Refrigerante', descricao: 'Coca-Cola, Sprite ou Fanta 350ml', preco: 5.50, categoria: 'Bebidas', disponivel: true, tempoPreparacao: 1 },
    { id: 11, nome: 'Suco Natural', descricao: 'Suco de laranja, limão ou maracujá', preco: 8.90, categoria: 'Bebidas', disponivel: true, tempoPreparacao: 5 },
    { id: 12, nome: 'Vinho Tinto', descricao: 'Taça de vinho tinto seco', preco: 15.00, categoria: 'Bebidas', disponivel: true, tempoPreparacao: 2 },

    // Sobremesas
    { id: 13, nome: 'Tiramisu', descricao: 'Sobremesa italiana com café e mascarpone', preco: 14.90, categoria: 'Sobremesas', disponivel: true, tempoPreparacao: 5 },
    { id: 14, nome: 'Pudim de Leite', descricao: 'Pudim caseiro com calda de caramelo', preco: 9.50, categoria: 'Sobremesas', disponivel: true, tempoPreparacao: 5 },
    { id: 15, nome: 'Sorvete', descricao: 'Sorvete de baunilha, chocolate ou morango', preco: 7.90, categoria: 'Sobremesas', disponivel: true, tempoPreparacao: 2 }
  ];

  private vendas: Venda[] = [];

  constructor() {
    console.log('RestaurantService inicializado');
  }

  getMesas(): Observable<Mesa[]> {
    return of([...this.mesas]).pipe(delay(500));
  }

  getProdutos(): Observable<Produto[]> {
    return of([...this.produtos]).pipe(delay(300));
  }

  getProdutosPorCategoria(): Observable<{categoria: string, produtos: Produto[]}[]> {
    const categorias = [...new Set(this.produtos.map(p => p.categoria))];
    const produtosPorCategoria = categorias.map(categoria => ({
      categoria,
      produtos: this.produtos.filter(p => p.categoria === categoria)
    }));
    return of(produtosPorCategoria).pipe(delay(300));
  }

  ocuparMesa(mesaId: number, garcom: string): Observable<boolean> {
    const mesa = this.mesas.find(m => m.id === mesaId);
    if (mesa && mesa.status === 'livre') {
      mesa.status = 'ocupada';
      mesa.garcom = garcom;
      mesa.horaAbertura = new Date();
      mesa.totalConta = 0;
      return of(true).pipe(delay(200));
    }
    return of(false).pipe(delay(200));
  }

  liberarMesa(mesaId: number): Observable<boolean> {
    const mesa = this.mesas.find(m => m.id === mesaId);
    if (mesa) {
      mesa.status = 'livre';
      mesa.garcom = undefined;
      mesa.horaAbertura = undefined;
      mesa.totalConta = undefined;
      return of(true).pipe(delay(200));
    }
    return of(false).pipe(delay(200));
  }

  atualizarTotalMesa(mesaId: number, total: number): Observable<boolean> {
    const mesa = this.mesas.find(m => m.id === mesaId);
    if (mesa) {
      mesa.totalConta = total;
      return of(true).pipe(delay(100));
    }
    return of(false).pipe(delay(100));
  }

  criarVenda(venda: Partial<Venda>): Observable<Venda> {
    const novaVenda: Venda = {
      id: this.vendas.length + 1,
      mesa: venda.mesa!,
      itens: venda.itens || [],
      subtotal: venda.subtotal || 0,
      desconto: venda.desconto || 0,
      taxa: venda.taxa || 0,
      total: venda.total || 0,
      status: 'aberta',
      dataAbertura: new Date(),
      garcom: venda.garcom || 'Sistema'
    };

    this.vendas.push(novaVenda);
    return of(novaVenda).pipe(delay(300));
  }

  finalizarVenda(vendaId: number, formaPagamento: string): Observable<boolean> {
    const venda = this.vendas.find(v => v.id === vendaId);
    if (venda) {
      venda.status = 'fechada';
      venda.dataFechamento = new Date();
      venda.formaPagamento = formaPagamento;

      // Atualizar status da mesa
      const mesa = this.mesas.find(m => m.id === venda.mesa.id);
      if (mesa) {
        mesa.status = 'conta';
      }

      return of(true).pipe(delay(500));
    }
    return of(false).pipe(delay(500));
  }
}
