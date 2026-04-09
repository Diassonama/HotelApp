import { DecimalPipe } from '@angular/common';
import {  Component, Injector, OnInit, PipeTransform } from '@angular/core';
import { FormControl } from '@angular/forms';
import { ModalDismissReasons, NgbActiveModal, NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { map, startWith } from 'rxjs/operators';
import { Bairro } from '@core/models/index';
import { BairroService } from '@service/index';
import {BasePage} from '@shared/base-page'
import { BairroFormComponent } from '../../bairroForm/bairro-form/bairro-form.component';
import { Publico } from '@shared/publico';



@Component({
  selector: 'app-bairro-list',
  templateUrl: './bairro-list.component.html',
  styleUrls: ['./bairro-list.component.scss']
})
export class BairroListComponent extends BasePage implements OnInit {

  constructor(injector: Injector,
    private modalService: NgbModal,
    public activeModal: NgbActiveModal,
    public pipe: DecimalPipe,
    private publico: Publico,
    private bairroService: BairroService
    ) {
    super(injector);
  }

  bairros : Bairro[] = [];
  localBairro : Bairro[] = [];
  public page = 1;
  public pageSize = 5;
  collectionSize = 0;
  closeResult = '';
  filter = new FormControl('');

  ngOnInit(): void {
    this.publico.verificaLincenca();
    this.loadBairro();
    this.filter.valueChanges.pipe(
      startWith(' '),
      map(text => this.search(text, this.pipe))
    ).subscribe(res => {
      this.bairros = res;
      this.collectionSize = res.length;
    });
  }

  loadBairro() {
  this.showLoadingView();
    this.bairroService.loadAll({}).subscribe((response: any) => {
        this.localBairro = response;
        this.bairros = response;
        if (this.localBairro && this.localBairro.length) {
          this.collectionSize = this.localBairro.length;
        }
        this.showContentView();
      }, error => {
        console.log('Error a efetuar requisicao', error);
       // this.showLoadingView();
      });
  }

  search(text: string, pipe: PipeTransform): Bairro[] {
    return this.localBairro.filter(disc => {
      const term = text.toLowerCase();
      return disc.Bairro1.toLowerCase().includes(term)
        //   || disc.Curso.Curso1.toLowerCase().includes(term)

         ;
    });
  }

  onAddDisciplina() {
    this.modalService.open(BairroFormComponent, { ariaLabelledBy: 'modal-basic-title', size: 'lg' }).result.then((result) => {
      this.closeResult = `Closed with: ${result}`;
      this.loadBairro();

    }
     , (reason) => {
      this.closeResult = `Dismissed ${this.getDismissReason(reason)}`;
      this.loadBairro();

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


  onEdit(employee: any){
    const modalref = this.modalService.open(BairroFormComponent, { ariaLabelledBy: 'modal-basic-title', size: 'lg' });
    modalref.componentInstance.bairro = employee;
    modalref.componentInstance.isReadOnly = true;
    modalref.result.then((result) => {
      this.closeResult = `Closed with: ${result}`;
      console.log('Modal close result', this.closeResult);
      this.loadBairro();
    }, (reason) => {
      this.closeResult = `Dismissed ${this.getDismissReason(reason)}`;
      console.log('Modal close result', this.closeResult);
      this.loadBairro();
    });
  }

  onDelete(id: any) {
    this.showLoadingView();
        this.bairroService.delete(id).subscribe((response: any) => {
          this.loadBairro();
          this.showMessageWithConfirm('Sucesso', 'Bairro apagado com sucesso', 'success').then(() => { this.activeModal.close('Update click')});

        }, (error: any) => {
          console.log('On error ocurr', error);
          this.loadBairro();
          this.showMessage('Erro', 'Ocorreu um erro ao apagar Bairro, Tente novamente', 'error').then(()=> this.activeModal.close('Update click'));
        });

  //    }






}

}
