import { Component, OnInit, ViewChild, AfterViewInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { MatTableDataSource } from '@angular/material/table';
import { MatPaginator } from '@angular/material/paginator';
import { MatSort } from '@angular/material/sort';
import { MatDialog } from '@angular/material/dialog';
import { TipoHospedagem } from '../../core/models/model';
import { TipoHospedagemService } from '../../core/services/tipo-hospedagem.service';
import { TipoHospedagemModalComponent } from './tipo-hospedagem-modal/tipo-hospedagem-modal.component';

@Component({
  selector: 'app-tipo-hospedagem',
  templateUrl: './tipo-hospedagem.component.html',
  styleUrls: ['./tipo-hospedagem.component.scss']
})
export class TipoHospedagemComponent implements OnInit, AfterViewInit {
  @ViewChild(MatPaginator) paginator!: MatPaginator;
  @ViewChild(MatSort) sort!: MatSort;

  dataSource = new MatTableDataSource<TipoHospedagem>();
  tiposHospedagem: any[] = [];
  isLoading = false;
  searchTerm = '';

  displayedColumns: string[] = [
    'id',
    'descricao',
    'valor',
    'acoes'
  ];

  constructor(
    private tipoHospedagemService: TipoHospedagemService,
    private dialog: MatDialog
  ) {}

  ngOnInit(): void {
    this.carregarTiposHospedagem();
  }

  ngAfterViewInit(): void {
    // Configurar filtro personalizado
    this.dataSource.filterPredicate = (data: TipoHospedagem, filter: string) => {
      const searchStr = filter.toLowerCase();
      const descricao = (data.descricao || '').toLowerCase();
      const id = (data.id || '').toString();

      return descricao.includes(searchStr) || id.includes(searchStr);
    };

    // Configurar paginação e ordenação após a view estar pronta
    setTimeout(() => {
      this.dataSource.paginator = this.paginator;
      this.dataSource.sort = this.sort;
    });
  }

  carregarTiposHospedagem(): void {
    this.isLoading = true;
    this.tipoHospedagemService.loadAll({}).subscribe({
      next: (response: any) => {
        this.tiposHospedagem = response.data || response;
        this.dataSource.data = this.tiposHospedagem;

        // Reassignar paginator e sort após carregar dados
        setTimeout(() => {
          if (this.paginator) {
            this.dataSource.paginator = this.paginator;
            this.paginator.pageSize = 5; // Forçar o pageSize
            this.paginator.pageIndex = 0; // Voltar para a primeira página
          }
          if (this.sort) {
            this.dataSource.sort = this.sort;
          }
        });

        console.log('Tipos de hospedagem carregados:', this.dataSource.data.length);
        this.isLoading = false;
      },
      error: (error) => {
        console.error('Erro ao carregar tipos de hospedagem:', error);
        this.isLoading = false;
      }
    });
  }

  aplicarFiltro(event?: Event): void {
    let filterValue = '';

    if (event) {
      filterValue = (event.target as HTMLInputElement).value;
    } else {
      // Quando chamado pelo botão clear
      filterValue = this.searchTerm;
    }

    this.searchTerm = filterValue;
    this.dataSource.filter = filterValue.trim().toUpperCase();

    if (this.dataSource.paginator) {
      this.dataSource.paginator.firstPage();
    }
  }

  limparFiltro(): void {
    this.searchTerm = '';
    this.dataSource.filter = '';

    if (this.dataSource.paginator) {
      this.dataSource.paginator.firstPage();
    }
  }

  novoTipoHospedagem(): void {
    const dialogRef = this.dialog.open(TipoHospedagemModalComponent, {
      width: '640px',
      maxWidth: '95vw',
      data: {
        tipoHospedagem: null,
        isEdit: false
      }
    });

    dialogRef.afterClosed().subscribe(result => {
      if (result) {
        this.carregarTiposHospedagem();
      }
    });
  }

  editarTipoHospedagem(tipoHospedagem: TipoHospedagem): void {
    const dialogRef = this.dialog.open(TipoHospedagemModalComponent, {
      width: '640px',
      maxWidth: '95vw',
      data: {
        tipoHospedagem: { ...tipoHospedagem },
        isEdit: true
      }
    });

    dialogRef.afterClosed().subscribe(result => {
      if (result) {
        this.carregarTiposHospedagem();
      }
    });
  }

  excluirTipoHospedagem(tipoHospedagem: TipoHospedagem): void {
    if (confirm(`Tem certeza que deseja excluir o tipo de hospedagem "${tipoHospedagem.descricao}"?`)) {
      // Note: Assuming there's a delete method in the service
      // You may need to add this to the TipoHospedagemService
      console.log('Excluir tipo hospedagem:', tipoHospedagem.id);
      // this.tipoHospedagemService.delete(tipoHospedagem.Id).subscribe({
      //   next: () => {
      //     this.carregarTiposHospedagem();
      //   },
      //   error: (error) => {
      //     console.error('Erro ao excluir tipo de hospedagem:', error);
      //   }
      // });
    }
  }

  formatarMoeda(valor: number): string {
    if (isNaN(valor) || valor === null || valor === undefined) return 'AOA 0,00';
    return new Intl.NumberFormat('pt-AO', {
      style: 'currency',
      currency: 'AOA',
      minimumFractionDigits: 2
    }).format(valor);
  }

  getValorMedio(): number {
    if (this.tiposHospedagem.length === 0) return 0;
    const total = this.tiposHospedagem.reduce((sum, tipo) => sum + (tipo.valor || 0), 0);
    return total / this.tiposHospedagem.length;
  }

  getMaiorValor(): number {
    if (this.tiposHospedagem.length === 0) return 0;
    return Math.max(...this.tiposHospedagem.map(tipo => tipo.valor || 0));
  }
}
