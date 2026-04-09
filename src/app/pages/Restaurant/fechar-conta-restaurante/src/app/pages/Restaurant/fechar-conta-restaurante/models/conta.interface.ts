export interface Conta {
  total: number;
  itens: Array<{
    nome: string;
    quantidade: number;
    precoUnitario: number;
  }>;
  desconto?: number;
  taxaServico?: number;
  metodoPagamento: string;
  status: 'aberta' | 'fechada';
}