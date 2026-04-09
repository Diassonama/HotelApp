import { Injectable } from '@angular/core';
import { Observable, of } from 'rxjs';
import { delay } from 'rxjs/operators';

// Enhanced interfaces
export interface PecaRoupa {
  id: number;
  nome: string;
  cor: string;
  tamanho: string;
  marca: string;
  descricao: string;
  categoria: string;
  observacoes?: string;
  prioridade: 'baixa' | 'normal' | 'alta' | 'urgente';
  servicoEspecial: boolean;
  valorEstimado: number;
  dataEntrada: Date;
  dataPrevista?: Date;
  dataFinalizacao?: Date;
  status: 'pendente' | 'em-processo' | 'finalizado' | 'entregue';
  numeroFicha: string;
  clienteId?: number;
  observacoesInternas?: string;
}

export interface CategoriaRoupa {
  id: string;
  nome: string;
  icone: string;
  cor: string;
  descricao: string;
  tempoMedio: number; // em horas
  valorBase: number; // valor base em euros
  ativa: boolean;
}

export interface TamanhoRoupa {
  id: string;
  nome: string;
  sigla: string;
  ordem: number;
  ativo: boolean;
}

export interface EstatisticasLavandaria {
  totalPecas: number;
  pecasPendentes: number;
  pecasEmProcesso: number;
  pecasFinalizadas: number;
  faturamentoMes: number;
  tempoMedioProcessamento: number;
}

@Injectable({
  providedIn: 'root'
})
export class LavendariaService {

  private categorias: CategoriaRoupa[] = [
    {
      id: 'camisas',
      nome: 'Camisas',
      icone: 'checkroom',
      cor: '#007BFF',
      descricao: 'Camisas sociais e casuais',
      tempoMedio: 24,
      valorBase: 3.50,
      ativa: true
    },
    {
      id: 'calcas',
      nome: 'Calças',
      icone: 'straighten',
      cor: '#28A745',
      descricao: 'Calças sociais e jeans',
      tempoMedio: 36,
      valorBase: 4.00,
      ativa: true
    },
    {
      id: 'saias',
      nome: 'Saias',
      icone: 'woman',
      cor: '#E91E63',
      descricao: 'Saias de todos os tipos',
      tempoMedio: 24,
      valorBase: 3.00,
      ativa: true
    },
    {
      id: 'blazers',
      nome: 'Blazers',
      icone: 'business_center',
      cor: '#6F42C1',
      descricao: 'Blazers e casacos sociais',
      tempoMedio: 48,
      valorBase: 8.00,
      ativa: true
    },
    {
      id: 'fatos',
      nome: 'Fatos',
      icone: 'person',
      cor: '#495057',
      descricao: 'Ternos completos',
      tempoMedio: 72,
      valorBase: 15.00,
      ativa: true
    },
    {
      id: 'vestidos',
      nome: 'Vestidos',
      icone: 'female',
      cor: '#FD7E14',
      descricao: 'Vestidos casuais e sociais',
      tempoMedio: 48,
      valorBase: 6.00,
      ativa: true
    },
    {
      id: 'casacos',
      nome: 'Casacos',
      icone: 'ac_unit',
      cor: '#17A2B8',
      descricao: 'Casacos e jaquetas',
      tempoMedio: 48,
      valorBase: 10.00,
      ativa: true
    },
    {
      id: 'acessorios',
      nome: 'Acessórios',
      icone: 'style',
      cor: '#FFC107',
      descricao: 'Gravatas, lenços, etc.',
      tempoMedio: 12,
      valorBase: 2.00,
      ativa: true
    },
    {
      id: 'cama-mesa',
      nome: 'Cama e Mesa',
      icone: 'bed',
      cor: '#20C997',
      descricao: 'Lençóis, toalhas, cortinas',
      tempoMedio: 24,
      valorBase: 5.00,
      ativa: true
    },
    {
      id: 'especiais',
      nome: 'Especiais',
      icone: 'star',
      cor: '#DC3545',
      descricao: 'Peças que requerem cuidado especial',
      tempoMedio: 96,
      valorBase: 20.00,
      ativa: true
    }
  ];

  private tamanhos: TamanhoRoupa[] = [
    { id: 'pp', nome: 'Extra Pequeno', sigla: 'PP', ordem: 1, ativo: true },
    { id: 'p', nome: 'Pequeno', sigla: 'P', ordem: 2, ativo: true },
    { id: 'm', nome: 'Médio', sigla: 'M', ordem: 3, ativo: true },
    { id: 'g', nome: 'Grande', sigla: 'G', ordem: 4, ativo: true },
    { id: 'gg', nome: 'Extra Grande', sigla: 'GG', ordem: 5, ativo: true },
    { id: 'xgg', nome: 'Extra Extra Grande', sigla: 'XGG', ordem: 6, ativo: true },
    { id: '36', nome: 'Tamanho 36', sigla: '36', ordem: 7, ativo: true },
    { id: '38', nome: 'Tamanho 38', sigla: '38', ordem: 8, ativo: true },
    { id: '40', nome: 'Tamanho 40', sigla: '40', ordem: 9, ativo: true },
    { id: '42', nome: 'Tamanho 42', sigla: '42', ordem: 10, ativo: true },
    { id: '44', nome: 'Tamanho 44', sigla: '44', ordem: 11, ativo: true },
    { id: '46', nome: 'Tamanho 46', sigla: '46', ordem: 12, ativo: true },
    { id: 'unico', nome: 'Tamanho Único', sigla: 'UN', ordem: 13, ativo: true }
  ];

  private pecasRoupa: PecaRoupa[] = [];
  private proximoNumeroFicha = 1;

  constructor() {
    console.log('LavendariaService inicializado');
  }

  getCategorias(): Observable<CategoriaRoupa[]> {
    return of(this.categorias.filter(cat => cat.ativa)).pipe(delay(300));
  }

  getTamanhos(): Observable<TamanhoRoupa[]> {
    return of(this.tamanhos.filter(tam => tam.ativo).sort((a, b) => a.ordem - b.ordem)).pipe(delay(200));
  }

  getPecasRoupa(): Observable<PecaRoupa[]> {
    return of([...this.pecasRoupa]).pipe(delay(400));
  }

  salvarPeca(peca: Partial<PecaRoupa>): Observable<PecaRoupa> {
    const categoria = this.categorias.find(cat => cat.id === peca.categoria);

    const novaPeca: PecaRoupa = {
      id: this.pecasRoupa.length + 1,
      nome: peca.nome || '',
      cor: peca.cor || '',
      tamanho: peca.tamanho || '',
      marca: peca.marca || '',
      descricao: peca.descricao || '',
      categoria: peca.categoria || '',
      observacoes: peca.observacoes || '',
      prioridade: peca.prioridade || 'normal',
      servicoEspecial: peca.servicoEspecial || false,
      valorEstimado: peca.valorEstimado || categoria?.valorBase || 5.00,
      dataEntrada: new Date(),
      status: 'pendente',
      numeroFicha: this.gerarNumeroFicha(),
      observacoesInternas: ''
    };

    // Calcular data prevista baseada na categoria
    if (categoria) {
      const dataPrevista = new Date();
      dataPrevista.setHours(dataPrevista.getHours() + categoria.tempoMedio);
      novaPeca.dataPrevista = dataPrevista;
    }

    this.pecasRoupa.push(novaPeca);
    return of(novaPeca).pipe(delay(500));
  }

  private gerarNumeroFicha(): string {
    const hoje = new Date();
    const ano = hoje.getFullYear().toString().slice(-2);
    const mes = (hoje.getMonth() + 1).toString().padStart(2, '0');
    const numero = this.proximoNumeroFicha.toString().padStart(4, '0');
    this.proximoNumeroFicha++;
    return `LAV${ano}${mes}${numero}`;
  }

  atualizarStatusPeca(id: number, novoStatus: PecaRoupa['status']): Observable<boolean> {
    const peca = this.pecasRoupa.find(p => p.id === id);
    if (peca) {
      peca.status = novoStatus;
      if (novoStatus === 'finalizado') {
        peca.dataFinalizacao = new Date();
      }
      return of(true).pipe(delay(300));
    }
    return of(false).pipe(delay(300));
  }

  getEstatisticas(): Observable<EstatisticasLavandaria> {
    const stats: EstatisticasLavandaria = {
      totalPecas: this.pecasRoupa.length,
      pecasPendentes: this.pecasRoupa.filter(p => p.status === 'pendente').length,
      pecasEmProcesso: this.pecasRoupa.filter(p => p.status === 'em-processo').length,
      pecasFinalizadas: this.pecasRoupa.filter(p => p.status === 'finalizado').length,
      faturamentoMes: this.pecasRoupa.reduce((total, peca) => total + peca.valorEstimado, 0),
      tempoMedioProcessamento: 36 // horas
    };

    return of(stats).pipe(delay(400));
  }

  buscarPecaPorFicha(numeroFicha: string): Observable<PecaRoupa | null> {
    const peca = this.pecasRoupa.find(p => p.numeroFicha === numeroFicha);
    return of(peca || null).pipe(delay(300));
  }
}
