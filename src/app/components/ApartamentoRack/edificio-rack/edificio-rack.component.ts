import { DecimalPipe } from '@angular/common';
import {  Component, Injector, OnInit, PipeTransform } from '@angular/core';
import { FormControl } from '@angular/forms';
import { ModalDismissReasons, NgbActiveModal, NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { map, startWith, takeUntil } from 'rxjs/operators';
import { Classe } from '@core/models/index';
import { ClasseService } from '@service/index';
import {BasePage} from '@shared/base-page'

import { Publico } from '@shared/publico';
import { Subject } from 'rxjs';
import { Router } from '@angular/router';

@Component({
  selector: 'app-edificio-rack',
  templateUrl: './edificio-rack.component.html',
  styleUrls: ['./edificio-rack.component.scss']
})
export class EdificioRackComponent extends BasePage implements OnInit {
  [x: string]: any;
  private destroySubject: Subject<void> = new Subject();
  constructor(injector: Injector,
    private modalService: NgbModal,
    public activeModal: NgbActiveModal,
    private route: Router,
    public pipe: DecimalPipe,
    private publico: Publico,
    private classeService: ClasseService
    ) {
    super(injector);
  }

  classes : Classe[] = [];
  localClasse : Classe[] = [];
  public page = 1;
  public pageSize = 5;
  collectionSize = 0;
  closeResult = '';
  filter = new FormControl('');

  ngOnInit(): void {
    this.publico.verificaLincenca();
    this.loadDisciplina();

  }

  loadDisciplina() {
  this.showLoadingView();
    this.classeService.loadAll({}).pipe(takeUntil(this.destroySubject)).subscribe((response: any) => {
        this.localClasse = response;
        this.classes = response;
        this.showContentView();
      }, error => {
        console.log('Error a efetuar requisicao', error);
       // this.showLoadingView();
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

  navigateTo(message: any){
    this.route.navigateByUrl("/Rack/" + message);
  }



ngOnDestroy() {
  // Unsubscribe from all observables
  this.destroySubject.next();
  this.destroySubject.complete();
}

}
