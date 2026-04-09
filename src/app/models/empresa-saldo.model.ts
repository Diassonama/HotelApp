export enum TipoLancamento {
  CREDITO = 'CREDITO',
  DEBITO = 'DEBITO'
}

export interface EmpresaSaldo {
  id: number;
  empresaId: number;
  saldo: number;
  dateCreated?: Date;
  lastModifiedDate?: Date;
  empresa?: any;
  empresaSaldoMovimentos?: EmpresaSaldoMovimento[];
}

export interface EmpresaSaldoMovimento {
  id: number;
  empresaSaldoId: number;
  valor: number;
  utilizadorId: string;
  documento: string;
  observacao: string;
  tipoLancamento: TipoLancamento;
  dateCreated?: Date;
  lastModifiedDate?: Date;
  empresaSaldo?: EmpresaSaldo;
  utilizador?: any;
}

export interface AdicionarSaldoRequest {
  empresaId: number;
  valor: number;
  documento: string;
  observacao?: string;
}

export interface DebitarSaldoRequest {
  empresaId: number;
  valor: number;
  documento: string;
  observacao?: string;
}

export interface SaldoEmpresaResponse {
  empresaId: number;
  empresaNome: string;
  saldoAtual: number;
  ultimoMovimento?: Date;
}
