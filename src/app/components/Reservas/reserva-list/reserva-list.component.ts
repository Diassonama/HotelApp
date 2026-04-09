import { Component, Injector, OnInit, OnDestroy } from '@angular/core';
import { ModalDismissReasons, NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { BasePage } from '../../../shared/base-page';
import { FormControl } from '@angular/forms';
import { debounceTime, takeUntil } from 'rxjs/operators';
import { DecimalPipe } from '@angular/common';
import { environment } from '../../../../environments/environment';
import { Router } from '@angular/router';
import { Publico } from '../../../shared/publico';
import { Subject } from 'rxjs';
import { PaginationFilter, Reserva } from '../../../core/models/model';
import { ReservaService } from '../../../core/services/reserva.service';
import { ReportServerService } from '@core/services';
import { ConsultaReservaComponent } from '@component/relatorio-pesquisa/consulta-reserva/consulta-reserva.component';

@Component({
  selector: 'app-reserva-list',
  templateUrl: './reserva-list.component.html',
  styleUrls: ['./reserva-list.component.scss']
})
export class ReservaListComponent extends BasePage implements OnInit, OnDestroy {
  private destroySubject: Subject<void> = new Subject();

  // Propriedades para a tabela Material
  displayedColumns: string[] = ['reserva', 'cliente', 'checkin', 'checkout', 'uh', 'quantidade', 'status', 'acoes'];

  // Disponibilizar Math para o template
  mathRef = Math;

  constructor(
    injector: Injector,
    private modalService: NgbModal,
    private router: Router,
    private publico: Publico,
    private reservaService: ReservaService,
    private reportService: ReportServerService,
    public pipe: DecimalPipe
  ) {
    super(injector);
  }

  reservas: any[] = [];
  localreservas: Reserva[] = [];
  public page = 1;
  public pageSize = 5;
  config: any;
  collectionSize = 0;
  termoBuscaChanged: Subject<string> = new Subject<string>();
  filter = new FormControl('');

  paginationFilter: PaginationFilter = {
    'paginationFilter.PageNumber': 1,
    'paginationFilter.PageSize': 5,
    'paginationFilter.SortBy': '',
    'paginationFilter.FieldFilter': '',
    'paginationFilter.SearchTerm': '',
    'paginationFilter.SortDirection': 'asc',
  };

  // Função para usar Math.min no template
  Math = Math;
  closeResult = '';

  ngOnInit(): void {
    this.config = {
      itemsPerPage: 5,
      filter: "",
      page: 1,
    };

    this.publico.verificaLincenca();
    this.loadData();
  }

  pageChanged(event: any) {
    this.paginationFilter['paginationFilter.PageNumber'] = event;
    this.filtro();
  }

  loadData() {
    this.showLoadingView();

    this.reservaService.filtro(this.paginationFilter)
      .pipe(takeUntil(this.destroySubject))
      .subscribe(
        (response: any) => {
          console.log('Dados recebidos:', response);
          this.localreservas = response.data;
          this.reservas = response.data;
          this.paginationFilter['paginationFilter.PageNumber'] = response.currentPage;
          this.collectionSize = response.totalCount;
          this.showContentView();
        },
        error => {
          console.log('Error a efetuar requisicao', error);

          // Dados de teste em caso de erro para testar o template
      /*     const dadosTest = [
            {
              Id: 1,
              clientes: { nome: 'João Silva' },
              dataEntrada: '2025-07-20',
              dataSaida: '2025-07-22',
              apartamentos: { codigo: '101' },
              quantidadeDeDias: 2
            },
            {
              Id: 2,
              clientes: { nome: 'Maria Santos' },
              dataEntrada: '2025-07-21',
              dataSaida: '2025-07-24',
              apartamentos: { codigo: '102' },
              quantidadeDeDias: 3
            }
          ]; */

        /*   this.reservas = dadosTest;
          this.collectionSize = dadosTest.length; */
          this.showContentView();
          this.showMessage('Aviso', 'Usando dados de teste. Verifique a conexão com o servidor.', 'warning');
        }
      );
  }

  filtro() {
    this.paginationFilter['paginationFilter.FieldFilter'] =
      this.paginationFilter['paginationFilter.FieldFilter'] || '';
    this.paginationFilter['paginationFilter.PageSize'] = this.pageSize;
    this.loadData();
  }

  applyFilter(filterValue: string) {
    if (this.termoBuscaChanged.observers.length === 0) {
      this.termoBuscaChanged
        .pipe(debounceTime(1000))
        .subscribe((filtrarPor) => {
          this.paginationFilter['paginationFilter.FieldFilter'] = filtrarPor;
          this.filtro();
        });
    }
    this.termoBuscaChanged.next(filterValue);
  }

  onDelete(id: any) {
    this.showMessageWithConfirm('Confirmar', 'Tem certeza que deseja excluir esta reserva?', 'question').then((result) => {
      if (result.isConfirmed) {
        try {
          this.showLoadingView();
          this.reservaService.deleteReservation(id);
          this.showContentView();
          this.showMessage('Sucesso', 'Reserva excluída com sucesso', 'success');
          this.loadData();
        } catch (error) {
          this.showContentView();
          this.showMessage('Erro', 'Erro ao excluir reserva', 'error');
          console.log('Erro ao excluir reserva:', error);
        }
      }
    });
  }

  getUrlPath(finalPath: string): string {
    return environment.API_URL_BASE + '/Image/' + finalPath;
  }

  onAddReserva() {
    // Navegar para o formulário de reserva
    this.router.navigate(['/reservas/form']);
  }

  onEditReserva(reserva: any) {
    // Navegar para o formulário de edição com o ID da reserva
    this.router.navigate(['/reservas/form', reserva.id]);
  }

  // Funções para paginação manual
  changePage(newPage: number): void {
    if (newPage >= 1 && newPage <= this.getTotalPages()) {
      this.page = newPage;
      this.paginationFilter['paginationFilter.PageNumber'] = newPage;
      this.filtro();
    }
  }

  getTotalPages(): number {
    return Math.ceil(this.collectionSize / this.pageSize);
  }

  getPages(): number[] {
    const totalPages = this.getTotalPages();
    const maxVisible = 5;
    const pages: number[] = [];

    let startPage = Math.max(1, this.page - Math.floor(maxVisible / 2));
    let endPage = Math.min(totalPages, startPage + maxVisible - 1);

    // Ajustar se não há páginas suficientes no final
    if (endPage - startPage < maxVisible - 1) {
      startPage = Math.max(1, endPage - maxVisible + 1);
    }

    for (let i = startPage; i <= endPage; i++) {
      pages.push(i);
    }

    return pages;
  }

  // Formatação de data
  formatDate(date: string | Date): string {
    if (!date) return '';

    const d = new Date(date);
    const day = d.getDate().toString().padStart(2, '0');
    const month = (d.getMonth() + 1).toString().padStart(2, '0');
    const year = d.getFullYear();

    return `${day}/${month}/${year}`;
  }

  // Funções de navegação compatíveis com o template
  onNew(): void {
    // Navegar para o formulário de nova reserva
    console.log('Navegando para o formulário de nova reserva');
    //this.router.navigate(['/Reservas/form/add']);

    // Navegar para o formulário de nova reserva em tabela
    console.log('Navegando para o formulário de nova reserva em tabela');
    this.router.navigate(['/Reservas/form-table/add']);
  }

  onEdit(id: number): void {
    // Navegar para o formulário de edição com o ID da reserva
    console.log('Navegando para o formulário de edição da reserva com ID:', id);
    this.router.navigate(['Reservas/form-table/', id]);
  }
  onPrint(reservaId: number): void {
    // Imprimir a lista de reservas
    console.log('Imprimindo a lista de reservas ' + reservaId);
    this.reportService.reservas(reservaId).subscribe((response: any) => {
      const blob = new Blob([response], { type: 'application/pdf' });
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      window.open(url);
      /* a.href = url;
      a.download = 'reservas.pdf';
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      window.URL.revokeObjectURL(url); */


    }, error => {
      console.error('Erro ao gerar o PDF:', error);
      this.showMessage('Erro', 'Erro ao gerar o PDF', 'error');
    });
  }

  onCalendar(): void {
    // Navegar para a visualização do calendário de reservas
    console.log('Navegando para o calendário de reservas');
    this.router.navigate(['/Reservas/calendar']);
  }

  ngOnDestroy() {
    // Unsubscribe from all observables
    this.destroySubject.next();
    this.destroySubject.complete();
  }
  private getDismissReason(reason: any): string {
    if (reason === ModalDismissReasons.ESC) {
      return 'by pressing ESC';
    } else if (reason === ModalDismissReasons.BACKDROP_CLICK) {
      return 'by clicking on a backdrop';
    } else {
      return `with: ${reason}`;
    }
  }
    pesquisaReserva() {
      this.modalService.open(ConsultaReservaComponent, {
        ariaLabelledBy: 'modal-basic-title', size: 'lg',
      })
      .result.then((result) => {
        this.closeResult = `Closed with: ${result}`;
        console.log('Modal close result', this.closeResult);
      },
        (reason) => {
          this.closeResult = `Dismissed ${this.getDismissReason(reason)}`;
          console.log('Modal close result', this.closeResult);
        }
      );
    }
}
