import { Component, OnInit, Injector } from '@angular/core';
import { MatTableDataSource } from '@angular/material/table'; // ADICIONAR ESTE IMPORT
import { BasePage } from '@shared/base-page';

@Component({
  selector: 'app-lavandaria-list',
  templateUrl: './lavendaria-list.component.html',
  styleUrls: ['./lavendaria-list.component.scss']
})
export class LavendariaListComponent extends BasePage implements OnInit {

  // Dados da tabela - USAR MatTableDataSource
  pecas: any[] = [];
  dataSource = new MatTableDataSource<any>([]); // ADICIONAR ESTA LINHA
  displayedColumns: string[] = ['numeroFicha', 'cliente', 'peca', 'status', 'valor', 'acoes'];

  // Estados
  loading = false;

  constructor(injector: Injector) {
    super(injector);
  }

  ngOnInit(): void {
    this.carregarPecas();
  }

  carregarPecas(): void {
    this.loading = true;

    // Dados simulados
    setTimeout(() => {
      this.pecas = [
        {
          id: 1,
          numeroFicha: 'LAV001',
          cliente: 'João Silva',
          quarto: '205',
          peca: 'Camisa Social',
          cor: 'Branca',
          status: 'Em Processo',
          valor: 5.50,
          dataEntrada: new Date('2024-08-07')
        },
        {
          id: 2,
          numeroFicha: 'LAV002',
          cliente: 'Maria Santos',
          quarto: '310',
          peca: 'Vestido',
          cor: 'Azul',
          status: 'Finalizado',
          valor: 12.00,
          dataEntrada: new Date('2024-08-06')
        },
        {
          id: 3,
          numeroFicha: 'LAV003',
          cliente: 'Carlos Oliveira',
          quarto: '450',
          peca: 'Terno',
          cor: 'Preto',
          status: 'Pendente',
          valor: 25.00,
          dataEntrada: new Date('2024-08-07')
        }
      ];

      // ATUALIZAR O DATASOURCE
      this.dataSource.data = this.pecas;
      this.loading = false;
    }, 1000);
  }

  editarPeca(peca: any): void {
    console.log('Editar peça:', peca);
    this.showMessage('Info', `Editando peça ${peca.numeroFicha}`, 'info');
  }

  excluirPeca(peca: any): void {
    console.log('Excluir peça:', peca);
    this.showMessage('Info', `Excluindo peça ${peca.numeroFicha}`, 'info');
  }

  gerarPDF(peca: any): void {
    console.log('Gerar PDF:', peca);
    this.showMessage('Success', `PDF gerado para ${peca.numeroFicha}`, 'success');
  }

  formatarMoeda(valor: number): string {
    return new Intl.NumberFormat('pt-PT', {
      style: 'currency',
      currency: 'EUR'
    }).format(valor);
  }

  getStatusColor(status: string): string {
    const cores = {
      'Pendente': '#ffc107',
      'Em Processo': '#007bff',
      'Finalizado': '#28a745',
      'Entregue': '#6c757d'
    };
    return cores[status as keyof typeof cores] || '#6c757d';
  }
}

