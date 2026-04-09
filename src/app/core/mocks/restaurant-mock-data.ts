import { Mesa, Produto, Venda } from '@core/models/restaurant.models';

export const MOCK_MESAS: Mesa[] = [
  { id: 1, numero: '01', capacidade: 4, status: 'livre' },
  { id: 2, numero: '02', capacidade: 2, status: 'ocupada', garcom: 'João Silva', horaAbertura: new Date(Date.now() - 1800000), totalConta: 45.50 },
  { id: 3, numero: '03', capacidade: 6, status: 'livre' },
  { id: 4, numero: '04', capacidade: 4, status: 'conta', garcom: 'Maria Santos', totalConta: 78.90 },
  { id: 5, numero: '05', capacidade: 8, status: 'reservada' },
  { id: 6, numero: '06', capacidade: 2, status: 'livre' },
  { id: 7, numero: '07', capacidade: 4, status: 'ocupada', garcom: 'Pedro Costa', horaAbertura: new Date(Date.now() - 3600000), totalConta: 32.20 },
  { id: 8, numero: '08', capacidade: 10, status: 'livre' },
  { id: 9, numero: '09', capacidade: 6, status: 'livre' },
  { id: 10, numero: '10', capacidade: 4, status: 'conta', garcom: 'Ana Oliveira', totalConta: 156.75 }
];

export const MOCK_PRODUTOS: Produto[] = [
  // Entradas
  {
    id: 1,
    nome: 'Bruschetta Italiana',
    descricao: 'Pão artesanal torrado com tomate fresco, manjericão e queijo mozzarella',
    preco: 12.50,
    categoria: 'Entradas',
    disponivel: true,
    tempoPreparacao: 10,
    imagem: '/assets/images/produtos/bruschetta.jpg'
  },
  {
    id: 2,
    nome: 'Carpaccio de Salmão',
    descricao: 'Fatias finas de salmão fresco com rúcula, alcaparras e molho de mostarda',
    preco: 18.90,
    categoria: 'Entradas',
    disponivel: true,
    tempoPreparacao: 5,
    imagem: '/assets/images/produtos/carpaccio.jpg'
  },
  {
    id: 3,
    nome: 'Camarão ao Alho',
    descricao: 'Camarões grandes grelhados com alho, azeite e ervas aromáticas',
    preco: 25.00,
    categoria: 'Entradas',
    disponivel: true,
    tempoPreparacao: 15,
    imagem: '/assets/images/produtos/camarao.jpg'
  },
  {
    id: 4,
    nome: 'Tábua de Queijos',
    descricao: 'Seleção de queijos portugueses com mel, nozes e pão',
    preco: 16.80,
    categoria: 'Entradas',
    disponivel: true,
    tempoPreparacao: 8,
    imagem: '/assets/images/produtos/queijos.jpg'
  },

  // Pratos Principais
  {
    id: 5,
    nome: 'Risotto de Cogumelos',
    descricao: 'Arroz arbório cremoso com cogumelos variados e parmesão',
    preco: 28.50,
    categoria: 'Pratos Principais',
    disponivel: true,
    tempoPreparacao: 25,
    imagem: '/assets/images/produtos/risotto.jpg'
  },
  {
    id: 6,
    nome: 'Salmão Grelhado',
    descricao: 'Salmão fresco grelhado com legumes salteados e molho de ervas',
    preco: 35.90,
    categoria: 'Pratos Principais',
    disponivel: true,
    tempoPreparacao: 20,
    imagem: '/assets/images/produtos/salmao.jpg'
  },
  {
    id: 7,
    nome: 'Frango à Parmegiana',
    descricao: 'Peito de frango empanado com molho de tomate e queijo derretido',
    preco: 24.90,
    categoria: 'Pratos Principais',
    disponivel: true,
    tempoPreparacao: 30,
    imagem: '/assets/images/produtos/parmegiana.jpg'
  },
  {
    id: 8,
    nome: 'Lasanha Bolonhesa',
    descricao: 'Lasanha tradicional com molho bolonhesa caseiro e queijo gratinado',
    preco: 22.50,
    categoria: 'Pratos Principais',
    disponivel: true,
    tempoPreparacao: 35,
    imagem: '/assets/images/produtos/lasanha.jpg'
  },
  {
    id: 9,
    nome: 'Picanha Grelhada',
    descricao: 'Picanha nobre grelhada com batatas rústicas e vinagrete',
    preco: 42.00,
    categoria: 'Pratos Principais',
    disponivel: true,
    tempoPreparacao: 25,
    imagem: '/assets/images/produtos/picanha.jpg'
  },
  {
    id: 10,
    nome: 'Bacalhau à Brás',
    descricao: 'Bacalhau desfiado com batata palha, ovos e azeitonas',
    preco: 26.80,
    categoria: 'Pratos Principais',
    disponivel: true,
    tempoPreparacao: 20,
    imagem: '/assets/images/produtos/bacalhau.jpg'
  },

  // Bebidas
  {
    id: 11,
    nome: 'Água Mineral',
    descricao: 'Água mineral natural sem gás 500ml',
    preco: 3.50,
    categoria: 'Bebidas',
    disponivel: true,
    tempoPreparacao: 1,
    imagem: '/assets/images/produtos/agua.jpg'
  },
  {
    id: 12,
    nome: 'Refrigerante',
    descricao: 'Coca-Cola, Sprite ou Fanta 350ml gelado',
    preco: 5.50,
    categoria: 'Bebidas',
    disponivel: true,
    tempoPreparacao: 1,
    imagem: '/assets/images/produtos/refrigerante.jpg'
  },
  {
    id: 13,
    nome: 'Suco Natural',
    descricao: 'Suco de laranja, limão, maracujá ou abacaxi 300ml',
    preco: 8.90,
    categoria: 'Bebidas',
    disponivel: true,
    tempoPreparacao: 5,
    imagem: '/assets/images/produtos/suco.jpg'
  },
  {
    id: 14,
    nome: 'Vinho Tinto',
    descricao: 'Taça de vinho tinto português seco selecionado',
    preco: 15.00,
    categoria: 'Bebidas',
    disponivel: true,
    tempoPreparacao: 2,
    imagem: '/assets/images/produtos/vinho.jpg'
  },
  {
    id: 15,
    nome: 'Cerveja Artesanal',
    descricao: 'Cerveja artesanal local 330ml gelada',
    preco: 7.50,
    categoria: 'Bebidas',
    disponivel: true,
    tempoPreparacao: 1,
    imagem: '/assets/images/produtos/cerveja.jpg'
  },
  {
    id: 16,
    nome: 'Café Expresso',
    descricao: 'Café expresso italiano tradicional',
    preco: 2.50,
    categoria: 'Bebidas',
    disponivel: true,
    tempoPreparacao: 3,
    imagem: '/assets/images/produtos/cafe.jpg'
  },

  // Sobremesas
  {
    id: 17,
    nome: 'Tiramisu',
    descricao: 'Sobremesa italiana com café, mascarpone e cacau',
    preco: 14.90,
    categoria: 'Sobremesas',
    disponivel: true,
    tempoPreparacao: 5,
    imagem: '/assets/images/produtos/tiramisu.jpg'
  },
  {
    id: 18,
    nome: 'Pudim de Leite Condensado',
    descricao: 'Pudim caseiro cremoso com calda de caramelo',
    preco: 9.50,
    categoria: 'Sobremesas',
    disponivel: true,
    tempoPreparacao: 5,
    imagem: '/assets/images/produtos/pudim.jpg'
  },
  {
    id: 19,
    nome: 'Gelado Artesanal',
    descricao: 'Sorvete artesanal de baunilha, chocolate ou morango',
    preco: 7.90,
    categoria: 'Sobremesas',
    disponivel: true,
    tempoPreparacao: 2,
    imagem: '/assets/images/produtos/gelado.jpg'
  },
  {
    id: 20,
    nome: 'Bolo de Chocolate',
    descricao: 'Fatia de bolo de chocolate com ganache e frutas vermelhas',
    preco: 12.50,
    categoria: 'Sobremesas',
    disponivel: true,
    tempoPreparacao: 3,
    imagem: '/assets/images/produtos/bolo.jpg'
  },
  {
    id: 21,
    nome: 'Cheesecake de Frutas',
    descricao: 'Cheesecake cremoso com calda de frutas vermelhas',
    preco: 13.80,
    categoria: 'Sobremesas',
    disponivel: false, // Temporariamente indisponível
    tempoPreparacao: 5,
    imagem: '/assets/images/produtos/cheesecake.jpg'
  }
];

export const MOCK_VENDAS_HISTORICO: Partial<Venda>[] = [
  {
    id: 1,
    mesa: MOCK_MESAS[1],
    total: 45.50,
    status: 'fechada',
    dataAbertura: new Date(Date.now() - 7200000),
    dataFechamento: new Date(Date.now() - 3600000),
    garcom: 'João Silva',
    formaPagamento: 'Cartão'
  },
  {
    id: 2,
    mesa: MOCK_MESAS[3],
    total: 78.90,
    status: 'fechada',
    dataAbertura: new Date(Date.now() - 10800000),
    dataFechamento: new Date(Date.now() - 7200000),
    garcom: 'Maria Santos',
    formaPagamento: 'Dinheiro'
  }
];
