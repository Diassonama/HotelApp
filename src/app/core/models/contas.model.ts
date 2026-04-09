export enum EstadoConta {
  Pendente = 'Pendente',
  Parcial = 'Parcial',
  Paga = 'Paga',
  Cancelada = 'Cancelada'
}

export interface ContaPagar {
  id: number;
  empresaId?: number;
  fornecedorNome: string;
  valorTotal: number;
  valorPago: number;
  saldo: number;
  dataEmissao: Date;
  dataVencimento?: Date;
  documento: string;
  observacao?: string;
  estado: EstadoConta;
  empresa?: any;
  isActive: boolean;
  dateCreated: Date;
  lastModifiedDate?: Date;
}

export interface ContaReceber {
  id: number;
  empresaId: number;
  checkinsId?: number;
  valorTotal: number;
  valorPago: number;
  saldo: number;
  dataEmissao: Date;
  dataVencimento?: Date;
  documento: string;
  observacao?: string;
  estado: EstadoConta;
  empresa?: any;
  checkins?: any;
  isActive: boolean;
  dateCreated: Date;
  lastModifiedDate?: Date;
}

export interface CriarContaPagarRequest {
  empresaId?: number;
  fornecedorNome: string;
  valor: number;
  vencimento?: Date;
  documento: string;
  observacao?: string;
}

export interface CriarContaReceberRequest {
  empresaId: number;
  checkinId?: number;
  valor: number;
  vencimento?: Date;
  documento: string;
  observacao?: string;
}

export interface PagarContaPagarRequest {
  contaPagarId: number;
  valor: number;
  tipoPagamentosId: number;
  //caixasId: number;
 // planoDeContasId: number;
  observacao?: string;
 // utilizadoresId: string;
}

export interface PagarContaReceberRequest {
  contaReceberId: number;
  valor: number;
  tipoPagamentosId: number;
 // caixasId: number;
 // planoDeContasId: number;
  observacao?: string;
  //utilizadoresId: string;
}
