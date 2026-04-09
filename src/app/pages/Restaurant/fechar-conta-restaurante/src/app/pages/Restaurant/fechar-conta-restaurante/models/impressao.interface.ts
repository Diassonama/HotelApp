export interface Impressao {
  detalhes: string; // Detalhes da fatura
  formato: 'PDF' | 'HTML'; // Formato da fatura
  data: Date; // Data da impressão
  total: number; // Total da conta
  itens: Array<{
    nome: string; // Nome do item
    quantidade: number; // Quantidade do item
    preco: number; // Preço do item
  }>; // Lista de itens da fatura
}