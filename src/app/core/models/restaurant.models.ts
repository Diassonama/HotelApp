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
