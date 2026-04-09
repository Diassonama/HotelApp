import { Injectable } from '@angular/core';
import { Observable, of } from 'rxjs';
import Swal from 'sweetalert2';
import { delay } from 'rxjs/operators';
import { PecaRoupa } from './lavandaria.service';
import { DadosPagamento } from './pagamento.service';

// Interfaces para impressão
export interface DadosCliente {
  nome: string;
  email: string;
  telefone: string;
  documento: string;
}

export interface DadosImpressao {
  tipo: 'ticket' | 'nota_fiscal' | 'recibo';
  peca: PecaRoupa;
  pagamento: DadosPagamento;
  numeroTicket?: string;
  cliente?: DadosCliente;
  dataImpressao: Date;
  numeroDocumento?: string;
}

export interface DadosRecibo {
  numeroRecibo: string;
  peca: PecaRoupa;
  pagamento: DadosPagamento;
  cliente?: DadosCliente;
  dataEmissao: Date;
  observacoes?: string;
  valorPago: number;
  formaPagamento: string;
}

export interface ResultadoImpressao {
  sucesso: boolean;
  numeroDocumento: string;
  caminhoArquivo?: string;
  erro?: string;
}

export interface ConfiguracaoImpressao {
  impressoraPadrao: string;
  formatoPapel: 'A4' | 'thermal' | 'custom';
  margem: {
    superior: number;
    inferior: number;
    esquerda: number;
    direita: number;
  };
  logo?: string;
  dadosEmpresa: {
    nome: string;
    endereco: string;
    telefone: string;
    email: string;
    nif: string;
  };
}

@Injectable({
  providedIn: 'root'
})
export class ImpressaoService {

  private configuracao: ConfiguracaoImpressao = {
    impressoraPadrao: 'HP LaserJet Pro',
    formatoPapel: 'thermal',
    margem: {
      superior: 10,
      inferior: 10,
      esquerda: 5,
      direita: 5
    },
    dadosEmpresa: {
      nome: 'Hotel Lavandaria Premium',
      endereco: 'Rua das Flores, 123 - Lisboa, Portugal',
      telefone: '+351 21 123 4567',
      email: 'lavandaria@hotel.com',
      nif: '123456789'
    }
  };

  private proximoNumeroDocumento = 1;
  private proximoNumeroRecibo = 1;

  constructor() {
    console.log('ImpressaoService inicializado');
  }

  imprimirTicketLavandaria(dados: DadosImpressao): Observable<ResultadoImpressao> {
    console.log('Imprimindo ticket de lavandaria:', dados);

    const numeroDocumento = this.gerarNumeroDocumento('TKT');

    // Simular processo de impressão
    const resultado: ResultadoImpressao = {
      sucesso: true,
      numeroDocumento: numeroDocumento,
      caminhoArquivo: `/impressoes/tickets/${numeroDocumento}.pdf`
    };

    // Gerar conteúdo do ticket
    this.gerarConteudoTicket(dados, numeroDocumento);

    return of(resultado).pipe(delay(1500));
  }

  imprimirNotaFiscalLavandaria(dados: DadosImpressao): Observable<ResultadoImpressao> {
    console.log('Imprimindo nota fiscal de lavandaria:', dados);

    const numeroDocumento = this.gerarNumeroDocumento('NF');

    // Validar dados do cliente para nota fiscal
    if (!dados.cliente || !dados.cliente.nome || !dados.cliente.documento) {
      return of({
        sucesso: false,
        numeroDocumento: '',
        erro: 'Dados do cliente são obrigatórios para emissão de nota fiscal'
      }).pipe(delay(500));
    }

    const resultado: ResultadoImpressao = {
      sucesso: true,
      numeroDocumento: numeroDocumento,
      caminhoArquivo: `/impressoes/notas-fiscais/${numeroDocumento}.pdf`
    };

    // Gerar conteúdo da nota fiscal
    this.gerarConteudoNotaFiscal(dados, numeroDocumento);

    return of(resultado).pipe(delay(2000));
  }

  // Novo método: imprimirRecibo
  imprimirReciboNovo(dadosRecibo: DadosRecibo): Observable<ResultadoImpressao> {
    console.log('Imprimindo recibo:', dadosRecibo);

    const numeroDocumento = dadosRecibo.numeroRecibo || this.gerarNumeroDocumento('REC');

    const resultado: ResultadoImpressao = {
      sucesso: true,
      numeroDocumento: numeroDocumento,
      caminhoArquivo: `/impressoes/recibos/${numeroDocumento}.pdf`
    };

    // Gerar conteúdo do recibo
    this.gerarConteudoRecibo(dadosRecibo, numeroDocumento);

    return of(resultado).pipe(delay(1200));
  }
 async imprimirRecibo(
    Factura: any,
    valorRecebido: any,
    abrirTipoReciboCallback: (tipo: any, Recibo: any) => void
  ) {
    const Recibo = Factura;
    try {
      const optionsResult = await this.showPostPaymentOptions(
        Recibo,
        valorRecebido
      );
      abrirTipoReciboCallback(optionsResult, Recibo);
    } catch (error) {
      console.error('Erro ao abrir o recibo', error);
      await this.showMessage(
        'Erro',
        'Ocorreu um erro ao abrir o recibo. Tente novamente',
        'error'
      );
    }
  }
  // Método alternativo que aceita DadosImpressao
  imprimirReciboLavandaria(dados: DadosImpressao): Observable<ResultadoImpressao> {
    const dadosRecibo: DadosRecibo = {
      numeroRecibo: this.gerarNumeroRecibo(),
      peca: dados.peca,
      pagamento: dados.pagamento,
      cliente: dados.cliente,
      dataEmissao: dados.dataImpressao,
      valorPago: dados.pagamento.valorPago || 0,
      formaPagamento: dados.pagamento.formaPagamento || 'N/A'
    };

    return this.imprimirReciboNovo(dadosRecibo);
  }

  private async getEmailForRecibo(): Promise<string | null> {
    const { value: email } = await Swal.fire({
      title: 'Informe o e-mail',
      input: 'email',
      inputLabel: 'Digite o e-mail para envio do recibo',
      inputPlaceholder: 'exemplo@dominio.com',
    });
    return email || null;
  }

  private async showMessage(
    title: string,
    message: string,
    icon: 'success' | 'error' | 'warning' | 'info'
  ): Promise<void> {
    await Swal.fire(title, message, icon);
  }

  private printOrOpenPdf(Recibo: any, action: 'Print' | 'Open') {
    // Implementar lógica de impressão ou abertura de PDF
    console.log(`Ação: ${action}, Recibo: ${Recibo}`);
  }

  private async showPostPaymentOptions(Recibo: string, valor: string) {
    const result = await Swal.fire({
      title: `Factura ${Recibo}`,
      text: `Total Pago: ${valor}`,
      icon: 'success',
      showCancelButton: true,
      showDenyButton: true,
      confirmButtonColor: 'green',
      cancelButtonColor: '#6c757d',
      denyButtonColor: 'red',
      confirmButtonText: '<i class="fa fa-print"></i> Imprimir',
      denyButtonText: '<i class="fa fa-file-pdf"></i> Download PDF',
      cancelButtonText: '<i class="fa fa-envelope"></i> Enviar/E-mail',
    });

    if (result.isConfirmed) return 'print';
    if (result.isDenied) return 'pdf';
    return 'email';
  }

  private gerarNumeroDocumento(prefixo: string): string {
    const hoje = new Date();
    const ano = hoje.getFullYear().toString().slice(-2);
    const mes = (hoje.getMonth() + 1).toString().padStart(2, '0');
    const dia = hoje.getDate().toString().padStart(2, '0');
    const numero = this.proximoNumeroDocumento.toString().padStart(4, '0');
    this.proximoNumeroDocumento++;

    return `${prefixo}${ano}${mes}${dia}${numero}`;
  }

  private gerarNumeroRecibo(): string {
    const hoje = new Date();
    const ano = hoje.getFullYear().toString().slice(-2);
    const mes = (hoje.getMonth() + 1).toString().padStart(2, '0');
    const numero = this.proximoNumeroRecibo.toString().padStart(4, '0');
    this.proximoNumeroRecibo++;

    return `REC${ano}${mes}${numero}`;
  }

  private gerarConteudoTicket(dados: DadosImpressao, numeroDocumento: string): void {
    const conteudo = `
╔═══════════════════════════════════════╗
║        ${this.configuracao.dadosEmpresa.nome}        ║
╠═══════════════════════════════════════╣
║ TICKET DE LAVANDARIA                  ║
╠═══════════════════════════════════════╣
║ Nº Ticket: ${numeroDocumento.padEnd(23)}║
║ Nº Ficha:  ${dados.peca.numeroFicha.padEnd(23)}║
║ Data:      ${this.formatarData(dados.dataImpressao).padEnd(23)}║
╠═══════════════════════════════════════╣
║ DADOS DA PEÇA                         ║
║ Peça:      ${dados.peca.nome.substring(0, 23).padEnd(23)}║
║ Cor:       ${dados.peca.cor.padEnd(23)}║
║ Tamanho:   ${dados.peca.tamanho.padEnd(23)}║
║ Marca:     ${(dados.peca.marca || 'N/A').padEnd(23)}║
║ Prioridade:${dados.peca.prioridade.padEnd(23)}║
╠═══════════════════════════════════════╣
║ PAGAMENTO                             ║
║ Valor:     €${dados.pagamento.valorPago?.toFixed(2).padStart(21)}║
║ Forma:     ${dados.pagamento.formaPagamento.padEnd(23)}║
║ Status:    PAGO                       ║
╠═══════════════════════════════════════╣
║ Previsão de entrega: 24-48h          ║
║ Guarde este ticket para retirada      ╚═══════════════════════════════════════╝
║ ${this.configuracao.dadosEmpresa.telefone.padEnd(37)}║
║ ${this.configuracao.dadosEmpresa.email.padEnd(37)}║
╚═══════════════════════════════════════╝
    `;

    console.log('Conteúdo do Ticket:', conteudo);
  }

  private gerarConteudoNotaFiscal(dados: DadosImpressao, numeroDocumento: string): void {
    const conteudo = `
═══════════════════════════════════════════════════════════════
                        NOTA FISCAL
                   Nº ${numeroDocumento}
═══════════════════════════════════════════════════════════════

EMITENTE:
${this.configuracao.dadosEmpresa.nome}
${this.configuracao.dadosEmpresa.endereco}
Tel: ${this.configuracao.dadosEmpresa.telefone}
Email: ${this.configuracao.dadosEmpresa.email}
NIF: ${this.configuracao.dadosEmpresa.nif}

CLIENTE:
Nome/Empresa: ${dados.cliente?.nome || 'N/A'}
Documento: ${dados.cliente?.documento || 'N/A'}
Email: ${dados.cliente?.email || 'N/A'}
Telefone: ${dados.cliente?.telefone || 'N/A'}

═══════════════════════════════════════════════════════════════
SERVIÇOS PRESTADOS
═══════════════════════════════════════════════════════════════

Descrição: Serviço de Lavandaria - ${dados.peca.nome}
Detalhes: Cor: ${dados.peca.cor}, Tamanho: ${dados.peca.tamanho}
Ficha: ${dados.peca.numeroFicha}
Quantidade: 1 unidade
Valor Unitário: €${dados.pagamento.valorPago?.toFixed(2)}
Valor Total: €${dados.pagamento.valorPago?.toFixed(2)}

═══════════════════════════════════════════════════════════════
TOTAIS
═══════════════════════════════════════════════════════════════

Subtotal: €${dados.pagamento.valorPago?.toFixed(2)}
IVA (23%): €${((dados.pagamento.valorPago || 0) * 0.23).toFixed(2)}
TOTAL: €${((dados.pagamento.valorPago || 0) * 1.23).toFixed(2)}

Forma de Pagamento: ${dados.pagamento.formaPagamento}
Data de Emissão: ${this.formatarDataCompleta(dados.dataImpressao)}

═══════════════════════════════════════════════════════════════
Esta nota fiscal foi emitida automaticamente pelo sistema.
Para esclarecimentos, entre em contato através do telefone
ou email informados acima.
═══════════════════════════════════════════════════════════════
    `;

    console.log('Conteúdo da Nota Fiscal:', conteudo);
  }

  private gerarConteudoRecibo(dadosRecibo: DadosRecibo, numeroDocumento: string): void {
    const conteudo = `
╔═══════════════════════════════════════╗
║        ${this.configuracao.dadosEmpresa.nome}        ║
╠═══════════════════════════════════════╣
║ RECIBO DE PAGAMENTO                   ║
╠═══════════════════════════════════════╣
║ Nº Recibo: ${numeroDocumento.padEnd(23)}║
║ Nº Ficha:  ${dadosRecibo.peca.numeroFicha.padEnd(23)}║
║ Data:      ${this.formatarData(dadosRecibo.dataEmissao).padEnd(23)}║
╠═══════════════════════════════════════╣
║ SERVIÇO PRESTADO                      ║
║ Descrição: ${dadosRecibo.peca.nome.substring(0, 23).padEnd(23)}║
║ Cor:       ${dadosRecibo.peca.cor.padEnd(23)}║
║ Tamanho:   ${dadosRecibo.peca.tamanho.padEnd(23)}║
║ Marca:     ${(dadosRecibo.peca.marca || 'N/A').padEnd(23)}║
╠═══════════════════════════════════════╣
║ DADOS DE PAGAMENTO                    ║
║ Valor Pago:€${dadosRecibo.valorPago.toFixed(2).padStart(22)}║
║ Forma:     ${dadosRecibo.formaPagamento.padEnd(23)}║
║ Status:    CONFIRMADO                 ║
╠═══════════════════════════════════════╣
${dadosRecibo.cliente ? `║ CLIENTE                               ║
║ Nome:      ${dadosRecibo.cliente.nome.substring(0, 23).padEnd(23)}║
║ Doc:       ${dadosRecibo.cliente.documento.padEnd(23)}║
╠═══════════════════════════════════════╣` : ''}
║ Recebemos de: ${(dadosRecibo.cliente?.nome || 'Cliente').substring(0, 19).padEnd(19)}║
║ A importância de: €${dadosRecibo.valorPago.toFixed(2).padStart(16)}║
║ Referente ao serviço de lavandaria    ║
║ da peça descrita acima.               ║
╠═══════════════════════════════════════╣
║ ${this.configuracao.dadosEmpresa.endereco.substring(0, 37).padEnd(37)}║
║ Tel: ${this.configuracao.dadosEmpresa.telefone.padEnd(32)}║
║ NIF: ${this.configuracao.dadosEmpresa.nif.padEnd(32)}║
╚═══════════════════════════════════════╝
    `;

    console.log('Conteúdo do Recibo:', conteudo);
  }

  private formatarData(data: Date): string {
    return data.toLocaleDateString('pt-PT', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric'
    });
  }

  private formatarDataCompleta(data: Date): string {
    return data.toLocaleString('pt-PT', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  }

  // Métodos de configuração
  getConfiguracao(): Observable<ConfiguracaoImpressao> {
    return of({ ...this.configuracao }).pipe(delay(200));
  }

  atualizarConfiguracao(novaConfig: Partial<ConfiguracaoImpressao>): Observable<boolean> {
    this.configuracao = { ...this.configuracao, ...novaConfig };
    console.log('Configuração de impressão atualizada:', this.configuracao);
    return of(true).pipe(delay(300));
  }

  // Método para testar impressora
  testarImpressora(): Observable<boolean> {
    console.log('Testando impressora...');
    // Simular teste de impressora
    return of(true).pipe(delay(1000));
  }

  // Método para obter status da impressora
  getStatusImpressora(): Observable<{ online: boolean; papel: boolean; tinta: boolean }> {
    // Simular status da impressora
    return of({
      online: true,
      papel: true,
      tinta: true
    }).pipe(delay(500));
  }

  // Métodos utilitários para diferentes tipos de impressão
  imprimirDocumentoGenerico(tipo: 'ticket' | 'recibo' | 'nota_fiscal', dados: any): Observable<ResultadoImpressao> {
    switch (tipo) {
      case 'ticket':
        return this.imprimirTicketLavandaria(dados);
      case 'recibo':
        return this.imprimirReciboLavandaria(dados);
      case 'nota_fiscal':
        return this.imprimirNotaFiscalLavandaria(dados);
      default:
        return of({
          sucesso: false,
          numeroDocumento: '',
          erro: 'Tipo de documento não suportado'
        }).pipe(delay(200));
    }
  }

  // Método para reimprimir documentos
  reimprimirDocumento(numeroDocumento: string, tipo: 'ticket' | 'recibo' | 'nota_fiscal'): Observable<ResultadoImpressao> {
    console.log(`Reimprimindo ${tipo} - Documento: ${numeroDocumento}`);

    // Simular busca e reimpressão do documento
    return of({
      sucesso: true,
      numeroDocumento: numeroDocumento,
      caminhoArquivo: `/impressoes/${tipo}s/${numeroDocumento}.pdf`
    }).pipe(delay(1000));
  }

  // Método para obter histórico de impressões
  getHistoricoImpressoes(): Observable<any[]> {
    // Simular histórico de impressões
    const historico = [
      {
        id: 1,
        numeroDocumento: 'TKT25080001',
        tipo: 'ticket',
        dataImpressao: new Date(),
        status: 'sucesso'
      },
      {
        id: 2,
        numeroDocumento: 'REC25080001',
        tipo: 'recibo',
        dataImpressao: new Date(),
        status: 'sucesso'
      }
    ];

    return of(historico).pipe(delay(300));
  }
}
