import { DecimalPipe } from '@angular/common';
import { Component, Injector, OnInit, PipeTransform } from '@angular/core';
import { FormControl } from '@angular/forms';
import { ModalDismissReasons, NgbActiveModal, NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { debounceTime, map, startWith, takeUntil } from 'rxjs/operators';
import { ContaCaixa } from '@core/models/index';
import { ContaCaixaService } from '@service/index';;
import { BasePage } from 'app/shared/base-page';
import { environment } from  '@env';
import { ProdutoFormComponent } from '../produto-form/produto-form.component';
import { Publico } from '@shared/publico';
import { Subject } from 'rxjs';

@Component({
  selector: 'app-produto-gridview',
  templateUrl: './produto-gridview.component.html',
  styleUrls: ['./produto-gridview.component.scss']
})
export class ProdutoGridviewComponent extends BasePage implements OnInit {
  [x: string]: any;
  private destroySubject: Subject<void> = new Subject();
  constructor(injector: Injector,private produtoservico: ContaCaixaService,
    private modalService: NgbModal,private publico: Publico, private activeModal: NgbActiveModal,
    public pipe: DecimalPipe) {super(injector);}

produtos : ContaCaixa[] = [];
localprodutos : ContaCaixa[] = [];
public page = 1;
public pageSize = 5;
collectionSize = 0;
termoBuscaChanged: Subject<string> = new Subject<string>();
config: any;
closeResult = '';
//filter = new FormControl('');



  ngOnInit(): void {
    this.publico.verificaLincenca();
    this.fillProdutos();

   /*  this.filter.valueChanges.pipe(
      startWith(' '),
      map(text => this.search(text, this.pipe))
    ).subscribe(res => {
      this.produtos = res;
      this.collectionSize = res.length;
    }); */

  }

  pageChanged(event: any) {
		this.config.page = event;
		this.filtro();
	   }

	applyFilter(filterValue: string) {
        if (this.termoBuscaChanged.observers.length === 0) {
          this.termoBuscaChanged
            .pipe(debounceTime(1000))
            .subscribe((filtrarPor) => {
              this.config.filter = filtrarPor;
              this.filtro();
            });
        }
        this.termoBuscaChanged.next(filterValue);
     }

	filtro(){
		  this.config.filter = this.config.filter == null ? this.config.filter = "" : this.config.filter
		  this.config.ItemsPerPage = this.pageSize;
		  this.fillProdutos();
		}

  fillProdutos() {
    this.showLoadingView();
    this.produtoservico.filtro(this.config).pipe(takeUntil(this.destroySubject)).subscribe((response: any) => {
        this.produtos = response.data;
        this.config = {
                      currentPage: response.currentPage,
                      page: 1,
                      filter: response.pagination.filter,
                      totalItems: response.total
                      }
       this.collectionSize = response.total;
        this.showContentView();
      }, error => {
        console.log('Error a efetuar requisicao', error);
       // this.showLoadingView();
      });
  }

  getUrlPath(finalPath: string): string {
    return environment.API_URL_BASE + '/Image/' + finalPath;
  }
  search(text: string, pipe: PipeTransform): ContaCaixa[] {
    return this.localprodutos.filter(aluno => {
      const term = text.toLowerCase();
      return aluno.Conta.toLowerCase().includes(term)
           || aluno.IdContaCaixa.toLowerCase().includes(term)
           || aluno.TipoProduto.toLowerCase().includes(term)
         ;
    });
  }

  Registar() {
    const modalref =  this.modalService.open(ProdutoFormComponent, { ariaLabelledBy: 'modal-basic-title' });
    modalref.componentInstance.titulo = "Registar Produto";
    modalref.result.then((result) => {
      this.closeResult = `Closed with: ${result}`;
            this.filtro();
    }
     , (reason) => {
      this.closeResult = `Dismissed ${this.getDismissReason(reason)}`;
            this.filtro();
    });
  }

  alterar(conta: any){
    const modalref = this.modalService.open(ProdutoFormComponent, { ariaLabelledBy: 'modal-basic-title' });
    modalref.componentInstance.conta = conta;
    modalref.componentInstance.isReadOnly = true;
    modalref.componentInstance.titulo = "Editar Produto";
    modalref.result.then((result) => {
      this.closeResult = `Closed with: ${result}`;
    }, (reason) => {
      this.closeResult = `Dismissed ${this.getDismissReason(reason)}`;
    });
  }

  delete(id: any) {
    this.showLoadingView();
    this.produtoservico.apagar(id).pipe(takeUntil(this.destroySubject)).subscribe((response: any) => {
      this.filtro();
      this.showMessage('Sucesso', 'Menu apagado com sucesso', 'success').then(()=> this.activeModal.close('Update click'));
    }, (error: any) => {
      this.filtro();
      this.showMessage('Erro', 'Ocorreu um erro ao apagar Menu, Tente novamente', 'error').then(()=> this.activeModal.close('Update click'));
    });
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

  ngOnDestroy() {
    // Unsubscribe from all observables
    this.destroySubject.next();
    this.destroySubject.complete();
  }
}
