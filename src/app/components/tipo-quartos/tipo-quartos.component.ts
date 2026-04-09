import { Component, OnInit, ViewChild } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { MatTableDataSource } from '@angular/material/table';
import { MatPaginator } from '@angular/material/paginator';
import { MatSort } from '@angular/material/sort';
import { MatDialog } from '@angular/material/dialog';
import { TipoQuarto } from '../../core/models/model';
import { TipoQuartoService } from '../../core/services/tipo-quarto.service';
import { TipoQuartoModalComponent } from './tipo-quarto-modal/tipo-quarto-modal.component';

@Component({
  selector: 'app-tipo-quartos',
  templateUrl: './tipo-quartos.component.html',
  styleUrls: ['./tipo-quartos.component.scss']
})
export class TipoQuartosComponent implements OnInit {
  @ViewChild(MatPaginator) paginator!: MatPaginator;
  @ViewChild(MatSort) sort!: MatSort;

  dataSource = new MatTableDataSource<TipoQuarto>();
  tiposQuarto: any[] = [];
  isLoading = false;
  searchTerm = '';

  displayedColumns: string[] = [
    'id',
    'descricao',
    'valorDiariaSingle',
    'valorDiariaDouble',
    'valorNoite',
    'acoes'
  ];

  constructor(
    private tipoQuartoService: TipoQuartoService,
    private dialog: MatDialog
  ) {}

  ngOnInit(): void {
    this.carregarTiposQuarto();
  }

  ngAfterViewInit(): void {
    this.dataSource.paginator = this.paginator;
    this.dataSource.sort = this.sort;

    // Configurar filtro personalizado
    this.dataSource.filterPredicate = (data: TipoQuarto, filter: string) => {
      const searchStr = filter.toLowerCase();
      return data.Descricao.toLowerCase().includes(searchStr) ||
             data.Id.toString().includes(searchStr);
    };
  }

  carregarTiposQuarto(): void {
    this.isLoading = true;
    this.tipoQuartoService.getTiposQuarto().subscribe({
      next: (tipos: any) => {
        this.tiposQuarto = tipos.data;
        this.dataSource.data = tipos.data;
        this.isLoading = false;
      },
      error: (error) => {
        console.error('Erro ao carregar tipos de quarto:', error);
        this.isLoading = false;
      }
    });
  }

  aplicarFiltro(event: Event): void {
    const filterValue = (event.target as HTMLInputElement).value;
    this.searchTerm = filterValue;
    this.dataSource.filter = filterValue.trim().toLowerCase();

    if (this.dataSource.paginator) {
      this.dataSource.paginator.firstPage();
    }
  }

  novoTipoQuarto(): void {
    const dialogRef = this.dialog.open(TipoQuartoModalComponent, {
      width: '640px',
      maxWidth: '95vw',
      data: {
        tipoQuarto: null,
        isEdit: false
      }
    });

    dialogRef.afterClosed().subscribe(result => {
      if (result) {
        this.carregarTiposQuarto();
      }
    });
  }

  editarTipoQuarto(tipoQuarto: TipoQuarto): void {
    const dialogRef = this.dialog.open(TipoQuartoModalComponent, {
      width: '635px',
      maxWidth: '95vw',
      data: {
        tipoQuarto: { ...tipoQuarto },
        isEdit: true
      }
    });

    dialogRef.afterClosed().subscribe(result => {
      if (result) {
        this.carregarTiposQuarto();
      }
    });
  }

  excluirTipoQuarto(tipoQuarto: TipoQuarto): void {
    if (confirm(`Tem certeza que deseja excluir o tipo de quarto "${tipoQuarto.Descricao}"?`)) {
      this.tipoQuartoService.deleteTipoQuarto(tipoQuarto.Id).subscribe({
        next: () => {
          this.carregarTiposQuarto();
        },
        error: (error) => {
          console.error('Erro ao excluir tipo de quarto:', error);
          alert('Erro ao excluir tipo de quarto. Tente novamente.');
        }
      });
    }
  }

  formatarMoeda(valor: number): string {
    return new Intl.NumberFormat('pt-AO', {
      style: 'currency',
      currency: 'AOA',
      minimumFractionDigits: 2
    }).format(valor);
  }

  getValorMedioSingle(): number {
    if (this.tiposQuarto.length === 0) return 0;
    const soma = this.tiposQuarto.reduce((acc, tipo) => acc + tipo.ValorDiariaSingle, 0);
    return soma / this.tiposQuarto.length;
  }

  getMaiorValor(): number {
    if (this.tiposQuarto.length === 0) return 0;
    return Math.max(...this.tiposQuarto.map(tipo =>
      Math.max(
        tipo.ValorDiariaSingle,
        tipo.ValorDiariaDouble,
        tipo.ValorDiariaTriple,
        tipo.ValorDiariaQuadruple,
        tipo.ValorNoite
      )
    ));
  }
}
