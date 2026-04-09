export interface Pagamento {
  metodo: string; // Método de pagamento (ex: Cartão, Dinheiro, etc.)
  valor: number; // Valor total do pagamento
  data: Date; // Data do pagamento
  status: 'pendente' | 'concluido' | 'cancelado'; // Status do pagamento
}