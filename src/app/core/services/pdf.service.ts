import { Injectable } from '@angular/core';
import { Observable, of } from 'rxjs';
import { delay } from 'rxjs/operators';
//import jsPDF from 'jspdf';
//import 'jspdf-autotable';
import { PecaRoupa } from './lavandaria.service';
import { DadosPagamento } from './pagamento.service';
import { Cliente } from './cliente.service';

export interface DocumentoPDF {
  tipo: 'ticket' | 'nota_fiscal' | 'relatorio';
  titulo: string;
  numero: string;
  dados: any;
  cliente?: Cliente;
}

@Injectable({
  providedIn: 'root'
})
export class PDFService {

  private configuracao = {
    empresa: {
      nome: 'Hotel Lavandaria Premium',
      endereco: 'Rua das Flores, 123 - Lisboa, Portugal',
      telefone: '+351 21 123 4567',
      email: 'lavandaria@hotel.com',
      nif: '123456789'
    },
    formato: {
      margemX: 20,
      margemY: 20,
      larguraPagina: 210,
      alturaPagina: 297
    }
  };

  constructor() {
    console.log('PDFService inicializado');
  }

  /* gerarTicketLavandaria(peca: PecaRoupa, pagamento: DadosPagamento, cliente?: Cliente): Observable<{ url: string; filename: string }> {
    try {
      const doc = new jsPDF();
      const numeroTicket = `TKT${Date.now()}`;

      // Header
      this.adicionarHeader(doc, 'TICKET DE LAVANDARIA', numeroTicket);

      let yPosition = 60;

      // Dados do cliente (se existir)
      if (cliente) {
        doc.setFontSize(14);
        doc.setFont('helvetica', 'bold');
        doc.text('DADOS DO CLIENTE:', 20, yPosition);

        yPosition += 10;
        doc.setFontSize(10);
        doc.setFont('helvetica', 'normal');
        doc.text(`Nome: ${cliente.nome}`, 20, yPosition);
        yPosition += 6;
        doc.text(`Quarto: ${cliente.quarto || 'N/A'}`, 20, yPosition);
        yPosition += 6;
        doc.text(`Telefone: ${cliente.telefone}`, 20, yPosition);
        yPosition += 15;
      }

      // Dados da peça
      doc.setFontSize(14);
      doc.setFont('helvetica', 'bold');
      doc.text('DADOS DA PEÇA:', 20, yPosition);

      yPosition += 10;
      doc.setFontSize(10);
      doc.setFont('helvetica', 'normal');

      const dadosPeca = [
        ['Ficha:', peca.numeroFicha],
        ['Peça:', peca.nome],
        ['Cor:', peca.cor],
        ['Tamanho:', peca.tamanho],
        ['Marca:', peca.marca || 'N/A'],
        ['Prioridade:', peca.prioridade],
        ['Valor:', `€${peca.valorEstimado.toFixed(2)}`]
      ];

      dadosPeca.forEach(([label, value]) => {
        doc.text(`${label}`, 20, yPosition);
        doc.text(`${value}`, 60, yPosition);
        yPosition += 6;
      });

      yPosition += 10;

      // Dados do pagamento
      doc.setFontSize(14);
      doc.setFont('helvetica', 'bold');
      doc.text('PAGAMENTO:', 20, yPosition);

      yPosition += 10;
      doc.setFontSize(10);
      doc.setFont('helvetica', 'normal');
      doc.text(`Valor Pago: €${pagamento.valorPago?.toFixed(2)}`, 20, yPosition);
      yPosition += 6;
      doc.text(`Forma: ${pagamento.formaPagamento}`, 20, yPosition);
      yPosition += 6;
      doc.text(`Status: PAGO`, 20, yPosition);

      yPosition += 20;

      // Instruções
      doc.setFontSize(12);
      doc.setFont('helvetica', 'bold');
      doc.text('INSTRUÇÕES:', 20, yPosition);
      yPosition += 8;
      doc.setFontSize(9);
      doc.setFont('helvetica', 'normal');
      doc.text('• Guarde este ticket para retirada da peça', 20, yPosition);
      yPosition += 5;
      doc.text('• Previsão de entrega: 24-48 horas', 20, yPosition);
      yPosition += 5;
      doc.text('• Em caso de dúvidas, entre em contato', 20, yPosition);

      // Footer
      this.adicionarFooter(doc);

      const pdfOutput = doc.output('blob');
      const url = URL.createObjectURL(pdfOutput);
      const filename = `ticket-${numeroTicket}.pdf`;

      return of({ url, filename }).pipe(delay(500));

    } catch (error) {
      console.error('Erro ao gerar PDF do ticket:', error);
      throw error;
    }
  }

  gerarNotaFiscal(peca: PecaRoupa, pagamento: DadosPagamento, cliente: Cliente): Observable<{ url: string; filename: string }> {
    try {
      const doc = new jsPDF();
      const numeroNF = `NF${Date.now()}`;

      // Header
      this.adicionarHeader(doc, 'NOTA FISCAL', numeroNF);

      let yPosition = 60;

      // Dados do cliente
      doc.setFontSize(14);
      doc.setFont('helvetica', 'bold');
      doc.text('DADOS DO CLIENTE:', 20, yPosition);

      yPosition += 10;
      doc.setFontSize(10);
      doc.setFont('helvetica', 'normal');

      const dadosCliente = [
        ['Nome/Empresa:', cliente.nome],
        ['Documento:', cliente.documento],
        ['Email:', cliente.email],
        ['Telefone:', cliente.telefone],
        ['Endereço:', cliente.endereco || 'N/A']
      ];

      dadosCliente.forEach(([label, value]) => {
        doc.text(`${label}`, 20, yPosition);
        doc.text(`${value}`, 50, yPosition);
        yPosition += 6;
      });

      yPosition += 15;

      // Tabela de serviços
      const colunas = ['Descrição', 'Qtd', 'Valor Unit.', 'Total'];
      const linhas = [[
        `Lavandaria - ${peca.nome}`,
        '1',
        `€${peca.valorEstimado.toFixed(2)}`,
        `€${peca.valorEstimado.toFixed(2)}`
      ]];

      (doc as any).autoTable({
        head: [colunas],
        body: linhas,
        startY: yPosition,
        theme: 'striped',
        headStyles: { fillColor: [70, 130, 180] },
        margin: { left: 20, right: 20 }
      });

      yPosition = (doc as any).lastAutoTable.finalY + 20;

      // Totais
      const subtotal = peca.valorEstimado;
      const iva = subtotal * 0.23;
      const total = subtotal + iva;

      doc.setFontSize(12);
      doc.setFont('helvetica', 'bold');
      doc.text(`Subtotal: €${subtotal.toFixed(2)}`, 140, yPosition);
      yPosition += 8;
      doc.text(`IVA (23%): €${iva.toFixed(2)}`, 140, yPosition);
      yPosition += 8;
      doc.text(`TOTAL: €${total.toFixed(2)}`, 140, yPosition);

      // Footer
      this.adicionarFooter(doc);

      const pdfOutput = doc.output('blob');
      const url = URL.createObjectURL(pdfOutput);
      const filename = `nota-fiscal-${numeroNF}.pdf`;

      return of({ url, filename }).pipe(delay(800));

    } catch (error) {
      console.error('Erro ao gerar PDF da nota fiscal:', error);
      throw error;
    }
  }

  gerarRelatorioLavandaria(pecas: PecaRoupa[], cliente?: Cliente): Observable<{ url: string; filename: string }> {
    try {
      const doc = new jsPDF();
      const numeroRelatorio = `REL${Date.now()}`;

      // Header
      this.adicionarHeader(doc, 'RELATÓRIO DE LAVANDARIA', numeroRelatorio);

      let yPosition = 60;

      // Dados do cliente (se específico)
      if (cliente) {
        doc.setFontSize(14);
        doc.setFont('helvetica', 'bold');
        doc.text(`CLIENTE: ${cliente.nome}`, 20, yPosition);
        yPosition += 6;
        doc.setFontSize(10);
        doc.setFont('helvetica', 'normal');
        doc.text(`Quarto: ${cliente.quarto || 'N/A'}`, 20, yPosition);
        yPosition += 15;
      }

      // Tabela de peças
      const colunas = ['Ficha', 'Peça', 'Cor', 'Status', 'Valor', 'Data'];
      const linhas = pecas.map(peca => [
        peca.numeroFicha,
        peca.nome,
        peca.cor,
        peca.status,
        `€${peca.valorEstimado.toFixed(2)}`,
        new Date(peca.dataEntrada).toLocaleDateString('pt-PT')
      ]);

      (doc as any).autoTable({
        head: [colunas],
        body: linhas,
        startY: yPosition,
        theme: 'striped',
        headStyles: { fillColor: [70, 130, 180] },
        margin: { left: 20, right: 20 },
        styles: { fontSize: 8 }
      });

      yPosition = (doc as any).lastAutoTable.finalY + 20;

      // Resumo
      const totalPecas = pecas.length;
      const valorTotal = pecas.reduce((sum, peca) => sum + peca.valorEstimado, 0);

      doc.setFontSize(12);
      doc.setFont('helvetica', 'bold');
      doc.text(`Total de Peças: ${totalPecas}`, 20, yPosition);
      yPosition += 8;
      doc.text(`Valor Total: €${valorTotal.toFixed(2)}`, 20, yPosition);

      // Footer
      this.adicionarFooter(doc);

      const pdfOutput = doc.output('blob');
      const url = URL.createObjectURL(pdfOutput);
      const filename = `relatorio-lavandaria-${numeroRelatorio}.pdf`;

      return of({ url, filename }).pipe(delay(1000));

    } catch (error) {
      console.error('Erro ao gerar PDF do relatório:', error);
      throw error;
    }
  }

  private adicionarHeader(doc: jsPDF, titulo: string, numero: string): void {
    // Logo/Nome da empresa
    doc.setFontSize(16);
    doc.setFont('helvetica', 'bold');
    doc.text(this.configuracao.empresa.nome, 20, 20);

    // Título do documento
    doc.setFontSize(14);
    doc.text(titulo, 20, 30);

    // Número do documento
    doc.setFontSize(12);
    doc.setFont('helvetica', 'normal');
    doc.text(`Nº: ${numero}`, 20, 40);

    // Data
    doc.text(`Data: ${new Date().toLocaleDateString('pt-PT')}`, 20, 48);

    // Linha separadora
    doc.line(20, 52, 190, 52);
  } */

  /* private adicionarFooter(doc: jsPDF): void {
    const pageHeight = doc.internal.pageSize.height;

    // Linha separadora
    doc.line(20, pageHeight - 30, 190, pageHeight - 30);

    // Dados da empresa
    doc.setFontSize(8);
    doc.setFont('helvetica', 'normal');
    doc.text(this.configuracao.empresa.endereco, 20, pageHeight - 22);
    doc.text(`Tel: ${this.configuracao.empresa.telefone} | Email: ${this.configuracao.empresa.email}`, 20, pageHeight - 16);
    doc.text(`NIF: ${this.configuracao.empresa.nif}`, 20, pageHeight - 10);
  } */

  downloadPDF(url: string, filename: string): void {
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    link.style.display = 'none';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  }
}
