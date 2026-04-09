import { Injectable } from '@angular/core';
import { Subject } from 'rxjs';
import { debounceTime, takeUntil } from 'rxjs/operators';
import { NgbModal, ModalDismissReasons } from '@ng-bootstrap/ng-bootstrap';

@Injectable({
  providedIn: 'root',
})
export class BaseService {
  protected termoBuscaChanged = new Subject<string>();
  protected destroySubject = new Subject<void>();
  protected paginationFilter: any = {};
  protected closeResult: string = '';

  //private destroySubject: Subject<void> = new Subject<void>();
 // public termoBuscaChanged: Subject<string> = new Subject<string>();

  constructor(protected modalService: NgbModal) {}

  configurarFiltro(debounceTimeMs: number, carregarDadosFn: () => void): void {
    this.termoBuscaChanged
      .pipe(debounceTime(debounceTimeMs), takeUntil(this.destroySubject))
      .subscribe((valor) => {
        console.log(valor);

        this.paginationFilter['paginationFilter.FieldFilter'] = valor;
        carregarDadosFn();
      });
  }

  alterarPagina(event: number, carregarDadosFn: () => void): void {
    this.paginationFilter['paginationFilter.PageNumber'] = event;
    carregarDadosFn();
  }

  aplicarFiltro(valor: string): void {
    console.log(valor);

    this.termoBuscaChanged.next(valor);
  }

  abrirModal(
    componente: any,
    lista: any | null,
    somenteLeitura: boolean,
    carregarDadosFn: () => void
  ): void {
    const modalRef = this.modalService.open(componente, {
      ariaLabelledBy: 'modal-basic-title',
      size: 'lg',
    });

    if (lista) {
      modalRef.componentInstance.listaRecebida = lista;
    }
    modalRef.componentInstance.isReadOnly = somenteLeitura;

    modalRef.result.then(
      (result) => {
        this.closeResult = `Modal fechado com: ${result}`;
        carregarDadosFn();
      },
      (reason) => {
        this.closeResult = `Modal fechado: ${this.obterRazaoFechamento(reason)}`;
        carregarDadosFn();
      }
    );
  }

  obterRazaoFechamento(reason: any): string {
    switch (reason) {
      case ModalDismissReasons.ESC:
        return 'Tecla ESC pressionada';
      case ModalDismissReasons.BACKDROP_CLICK:
        return 'Clique fora do modal';
      default:
        return `Razão desconhecida: ${reason}`;
    }
  }

  limpar(): void {
    this.destroySubject.next();
    this.destroySubject.complete();
  }
}
