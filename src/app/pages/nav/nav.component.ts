import { Perfil } from './../../core/models/model';
import { BreakpointObserver } from '@angular/cdk/layout';
import { Component, OnInit, Injector, ViewChild, HostListener,  } from '@angular/core';
import { MatSidenav } from '@angular/material/sidenav';
import { Router } from '@angular/router';
import { delay, takeUntil } from 'rxjs/operators';
import { Observable, Subject } from 'rxjs';
// import { AuthService } from '@service/auth/auth.service';
// import { BasePage } from '@shared/base-page';
// import { UtilsService, SerialService, MenuService ,ParamService, AlertService} from '@service/index';
// import { User, SerialSistema, Menu } from '@core/models/index';
import { map, take } from 'rxjs/operators';
import { ModalDismissReasons, NgbModal } from '@ng-bootstrap/ng-bootstrap';
// import { CaixaPesquisaComponent } from '@component/caixa-pesquisa/caixa-pesquisa.component';
// import { RelatorioPesquisaComponent } from '@component/relatorio-pesquisa/relatorio-pesquisa.component';
// import { CaixaServicoComponent } from '@component/relatorio-pesquisa/caixa-servico/caixa-servico.component';
// import { ResumoClasseComponent } from '@component/relatorio-pesquisa/resumo-classe/resumo-classe.component';
// import { DemostrativoMensalComponent } from '@component/relatorio-pesquisa/demostrativo-mensal/demostrativo-mensal.component';
// import { BalancoComponent } from '@component/relatorio-pesquisa/balanco/balanco.component';
// import { AlunoConfirmaMatriculaComponent } from '@component/relatorio-pesquisa/aluno-confirma-matricula/aluno-confirma-matricula.component';
import 'bootstrap';
import * as $ from 'jquery';
// import { TooltipPosition } from '@shared/tooltip/tooltip.enums';
// import { PesquisaAlunoDividaTurmaComponent } from '@component/relatorio-pesquisa/pesquisa-aluno-divida-turma/pesquisa-aluno-divida-turma.component';
// import { PesquisaCartaDevedorComponent } from '@component/relatorio-pesquisa/pesquisa-carta-devedor/pesquisa-carta-devedor.component';
// import { CONSTS } from '@shared/const';
// import { MiniPautaComponent } from '@component/relatorio-pesquisa/mini-pauta/mini-pauta.component';
// import { MiniPautaGeralComponent } from '@component/relatorio-pesquisa/mini-pauta-geral/mini-pauta-geral.component';
// import { PautaComponent } from '@component/relatorio-pesquisa/pauta/pauta.component';
import { MatSnackBar } from '@angular/material/snack-bar';
import { log } from 'console';
import { strict } from 'assert';
import { ReciboService } from '@core/services/recibo.service';

@Component({
  selector: 'app-nav2',
  templateUrl: './nav2.component.html',
  styleUrls: ['./nav2.component.scss'],
})
export class NavComponent implements OnInit {
  [x: string]: any;
  @ViewChild(MatSidenav)
  sidenav!: MatSidenav;
  //user : User;

  // _serial: SerialSistema;
  titulo: any;
  perc: any;
  userRoutes: any[] = [];
  result: any;
  closeResult = '';
  anolectivo:any;

  // user: Observable<User>;
  private destroySubject: Subject<void> = new Subject();
  constructor(
    injector: Injector,
    private observer: BreakpointObserver,
    private router: Router,
    // public _utilSrvcs: UtilsService,
    // public _authSrvcs: AuthService,
    // private param: ParamService,
    private modalService: NgbModal,
    // private serial: SerialService,
    // private menuService: MenuService,
   // private snackBar: MatSnackBar,
   // private alertService: AlertService,
    private routerCtrl: Router,
    private reciboService: ReciboService
  ) {
    // this.loadMenu();
  }


  // Lista de itens da barra lateral
  navItems = [
    { text: 'Gestão', icon: 'dashboard', link: '/gestao' },
    { text: 'Go!', icon: 'shopping_bag', link: '/go' },
    { text: 'Apps', icon: 'layers', link: '/apps' }
  ];

  menuItems = [
    { label: 'Home', icon: 'home' },
    { label: 'Profile', icon: 'person' },
    { label: 'Settings', icon: 'settings' },
    { label: 'Logout', icon: 'logout' }
  ];
  changeMode(mode: 'side' | 'over' | 'push') {
    this.sidenavMode = mode;
    this.sidenavOpen = mode !== 'over'; // Close sidenav if in "over" mode
    console.log("ver");

  }

  title = 'GHotel - Software de Gestão de Hotel';
  perfil?: string;
  // TooltipPosition: typeof TooltipPosition = TooltipPosition;
  countdown : number = 60;
  intervalId: any;
  x = 0;
  y = 0;
  coordinates = "";
  permissao: boolean=false;
  @HostListener('mousemove', ['$event'])
  onMouseMove($event: MouseEvent): void {
      this.x = $event.clientX;
      this.y = $event.clientY;
      this.coordinates = `${this.x},${this.y}`;
  }
  sidenavMode: 'side' | 'over' | 'push' = 'side';
  sidenavOpen = true;
  isCollapsed = false;
  isSidenavOpen = true;

  isHovering: boolean = false; // Controla o estado do hover

  onMouseEnter() {
    this.isHovering = true;
  }

  onMouseLeave() {
    this.isHovering = false;
  }

  openSidenav(): void {
    if (!this.isSidenavOpen) {
      this.isSidenavOpen = true;
    }
  }
  openSidenav2(): void {
     if (!this.isCollapsed) {
      this.isCollapsed = true;
    }
   // this.isCollapsed = !this.isCollapsed;
    console.log("side");

  }
  toggleSidenav(): void {
    this.sidenavOpen = !this.sidenavOpen;
   // this.isSidenavOpen = !this.isSidenavOpen;
    console.log('florindo togle');


  }
  toggleSidenav2() {
    this.isCollapsed = !this.isCollapsed;
  }
  toggleCollapse() {
    this.isCollapsed = !this.isCollapsed;
    console.log('florindo togle22');
  }

  // Função para lidar com hover no sidebar
  onSidenavHover(isHovering: boolean): void {
    // Implementar lógica de hover se necessário
    // Por exemplo, mostrar tooltips quando collapsed
    if (this.isCollapsed && isHovering) {
      // Pode adicionar lógica adicional aqui
    }
  }

  // Fecha o sidenav ao retirar o mouse
  closeSidenav(): void {
   // this.isSidenavOpen = false;
   /*  if (this.isSidenavOpen) {
      this.isSidenavOpen = false;
    } */
    this.isSidenavOpen = !this.isSidenavOpen;
  }

  openSidenavb() {
    this.MatSidenav.open();
  }
  closeSidenavb() {
    this.MatSidenav.close();
  }
  // Alterna o estado do sidenav ao clicar no botão

  ngOnInit(): void {

    // Menu temporário para teste
    this.userRoutes = [
      {
        menu: {
          nome: 'Reservas',
          path: '/reservas',
          preIcon: 'hotel'
        }
      },
      {
        menu: {
          nome: 'Clientes',
          path: '/clientes',
          preIcon: 'people'
        }
      },
      {
        menu: {
          nome: 'Quartos',
          path: '/quartos',
          preIcon: 'meeting_room'
        }
      }
    ];

    /*
    if(this._authSrvcs.hasLogedUser()){
      this.user = this._authSrvcs.currentUser$;
      this.perfil = atob(localStorage.getItem(CONSTS.USER_PERMITION_LABEL) || '').toString().trim();
      this.loadParam();
      this.getSerial();
      this._authSrvcs.updatemenu.subscribe((res:any) => {
        this.loadMenu();
      });
    }

    this.loadMenu();
    */
  }

  getSerial(){
    this.serial.loadAll({}).pipe(takeUntil(this.destroySubject)).subscribe((res: any) => {
      this._serial = res;
      this.perc = res.Prazo - res.contador;
      this.result = (100 * this.perc) / res.Prazo;
      this.titulo = this.formatSubtitle(this.result);
    });
  }


/*   startTimer(){
    this.intervalId = setInterval(() => {
      if (this.countdown > 0){
        this.countdown--;
      } else {
          this.showAlert();
          this.resetTimer();

        }

    },1000);

  } */

 /*  showAlert(){
    console.log('o tempo passou');

    this.alertService.openSnackBar('Temos Apartamentos com divida','successful','Close')

  }
  resetTimer(){
    this.countdown = 60;
  }
 */
  loadParam(){
    this.param.loadAll({}).pipe(takeUntil(this.destroySubject)).subscribe((response: any) => {
      this.anolectivo = response.data[0].DataInicio;
     /*  this.tiporecibo = response[0].TipoRecibo;
      this.numeroParcela = response[0].Parcela;
      this.dataInicio = new Date(response[0].DataInicio);
      this.mes = this.dataInicio.getMonth()+1; */
    })
  }

  loadMenu() {
    let role = localStorage.getItem('USER_PERMITION');
    if (role) {
      this.menuService.menuByRole(atob(role)).pipe(takeUntil(this.destroySubject)).subscribe((res: any) => {
        this.userRoutes = res.data;
      });
    }
  }



/*
  pesquisaMovimento() {this.modalService.open(CaixaPesquisaComponent, {ariaLabelledBy: 'modal-basic-title',size: 'md',
      })
      .result.then( (result) => {
          this.closeResult = `Closed with: ${result}`;
          console.log('Modal close result', this.closeResult);
        },
        (reason) => {
          this.closeResult = `Dismissed ${this.getDismissReason(reason)}`;
          console.log('Modal close result', this.closeResult);
        }
      );
  }

  miniPauta() {this.modalService.open(MiniPautaComponent, {ariaLabelledBy: 'modal-basic-title',size: 'md',
})
.result.then( (result) => {
    this.closeResult = `Closed with: ${result}`;
    console.log('Modal close result', this.closeResult);
  },
  (reason) => {
    this.closeResult = `Dismissed ${this.getDismissReason(reason)}`;
    console.log('Modal close result', this.closeResult);
  }
);
}

miniPautaGeral() {this.modalService.open(MiniPautaGeralComponent, {ariaLabelledBy: 'modal-basic-title',size: 'md',
})
.result.then( (result) => {
    this.closeResult = `Closed with: ${result}`;
    console.log('Modal close result', this.closeResult);
  },
  (reason) => {
    this.closeResult = `Dismissed ${this.getDismissReason(reason)}`;
    console.log('Modal close result', this.closeResult);
  }
);
}

pauta() {this.modalService.open(PautaComponent, {ariaLabelledBy: 'modal-basic-title',size: 'md',
})
.result.then( (result) => {
    this.closeResult = `Closed with: ${result}`;
    console.log('Modal close result', this.closeResult);
  },
  (reason) => {
    this.closeResult = `Dismissed ${this.getDismissReason(reason)}`;
    console.log('Modal close result', this.closeResult);
  }
);
}


  pesquisaRelatorio() {this.modalService.open(RelatorioPesquisaComponent, {ariaLabelledBy: 'modal-basic-title',size: 'md',
})
.result.then( (result) => {
    this.closeResult = `Closed with: ${result}`;
    console.log('Modal close result', this.closeResult);
  },
  (reason) => {
    this.closeResult = `Dismissed ${this.getDismissReason(reason)}`;
    console.log('Modal close result', this.closeResult);
  }
);
}

pesquisaDividaTurma() {this.modalService.open(PesquisaAlunoDividaTurmaComponent, {ariaLabelledBy: 'modal-basic-title',size: 'md',
})
.result.then( (result) => {
    this.closeResult = `Closed with: ${result}`;
    console.log('Modal close result', this.closeResult);
  },
  (reason) => {
    this.closeResult = `Dismissed ${this.getDismissReason(reason)}`;
    console.log('Modal close result', this.closeResult);
  }
);
}
cartaDevedor() {this.modalService.open(PesquisaCartaDevedorComponent, {ariaLabelledBy: 'modal-basic-title',size: 'md',
})
.result.then( (result) => {
    this.closeResult = `Closed with: ${result}`;
    console.log('Modal close result', this.closeResult);
  },
  (reason) => {
    this.closeResult = `Dismissed ${this.getDismissReason(reason)}`;
    console.log('Modal close result', this.closeResult);
  }
);
}

pesquisaCaixaServico1() {this.modalService.open(CaixaServicoComponent, {ariaLabelledBy: 'modal-basic-title',size: 'md',
})
.result.then( (result) => {
    this.closeResult = `Closed with: ${result}`;
    console.log('Modal close result', this.closeResult);
  },
  (reason) => {
    this.closeResult = `Dismissed ${this.getDismissReason(reason)}`;
    console.log('Modal close result', this.closeResult);
  }
);
}

balanco1() {this.modalService.open(BalancoComponent, {ariaLabelledBy: 'modal-basic-title',size: 'md',
})
.result.then( (result) => {
    this.closeResult = `Closed with: ${result}`;
    console.log('Modal close result', this.closeResult);
  },
  (reason) => {
    this.closeResult = `Dismissed ${this.getDismissReason(reason)}`;
    console.log('Modal close result', this.closeResult);
  }
);
}


resumoClasse1(tipo: any) {const modalref = this.modalService.open(ResumoClasseComponent, {ariaLabelledBy: 'modal-basic-title',size: 'md',
})
modalref.componentInstance.Tipo = tipo;
modalref.result.then( (result) => {
    this.closeResult = `Closed with: ${result}`;
    console.log('Modal close result', this.closeResult);
  },
  (reason) => {
    this.closeResult = `Dismissed ${this.getDismissReason(reason)}`;
    console.log('Modal close result', this.closeResult);
  }
);
}

demostrativo(tipo: string) {const modalref = this.modalService.open(DemostrativoMensalComponent, {ariaLabelledBy: 'modal-basic-title',size: 'md'})
modalref.componentInstance.Tipo = tipo;
modalref.result.then( (result) => {
    this.closeResult = `Closed with: ${result}`;
    console.log('Modal close result', this.closeResult);
  },
  (reason) => {
    this.closeResult = `Dismissed ${this.getDismissReason(reason)}`;
    console.log('Modal close result', this.closeResult);
  }
);
}
openModal(component: any, size: 'sm' | 'md' | 'lg' | 'xl' = 'md', additionalConfig?: any, instanceData?: any) {
  const modalRef = this.modalService.open(component, {
    ariaLabelledBy: 'modal-basic-title',
    size: size,
    ...additionalConfig, // Permite passar configurações adicionais
  });

  // Configurar dados na instância do componente modal, se fornecido
  if (instanceData) {
    Object.assign(modalRef.componentInstance, instanceData);
  }

  modalRef.result.then(
    (result) => {
      this.closeResult = `Closed with: ${result}`;
      console.log('Modal close result', this.closeResult);
    },
    (reason) => {
      this.closeResult = `Dismissed ${this.getDismissReason(reason)}`;
      console.log('Modal close result', this.closeResult);
    }
  );
}

pesquisaCaixaServico() {
  this.openModal(CaixaServicoComponent);
}

balanco() {
  this.openModal(BalancoComponent);
}

resumoClasse(tipo: any) {
  this.openModal(ResumoClasseComponent, 'md', {}, { Tipo: tipo });
}


alunoMatriculados(tipo: string) {const modalref = this.modalService.open(AlunoConfirmaMatriculaComponent, {ariaLabelledBy: 'modal-basic-title',size: 'md'})
modalref.componentInstance.Tipo = tipo;
var title;
if (tipo =='1'){
  title = 'Lista de Inquilinos'
} else if (tipo = '2'){
  title = 'Lista de Inquilinos que Confirmarm'
}else if (tipo = '2'){
  title = 'Lista de Inquilinos que não Confirmarm'
}

modalref.componentInstance.Titulo = title;

modalref.result.then( (result) => {
    this.closeResult = `Closed with: ${result}`;
    console.log('Modal close result', this.closeResult);
  },
  (reason) => {
    this.closeResult = `Dismissed ${this.getDismissReason(reason)}`;
    console.log('Modal close result', this.closeResult);
  }
);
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
*/
  formatSubtitle(percent: number) {
    console.log(percent);

    if (percent >= 100) {
      return 'A sua lincença expirou';
    } else if (percent == 99) {
      return 'A sua Lincênça termina Hoje';
    } else if (percent == 98) {
      return 'A sua Lincênça termina amanhã';
    } else {
      return 'Lincênça termina em ' + this._serial.contador + ' dias';
    }
  }

 /*  ngAfterViewInit() {
    this.observer
      .observe(['(max-width: 800px)'])
      .pipe(delay(1))
      .subscribe((res) => {
        if (res.matches) {
          this.sidenav.mode = 'over';
          this.sidenav.close();
        } else {
          this.sidenav.mode = 'side';
          this.sidenav.open();
        }
      });
  } */

  showMenu(): boolean {
    this.sidenav.mode = 'push';
    this.sidenav.ngOnDestroy();
    return this.router.url !== '/login';
  }

  logout() {
    this._authSrvcs.clearUserToken();
    this.routerCtrl.navigateByUrl('/login');
  }

  ngOnDestroy() {
    // Unsubscribe from all observables
    this.destroySubject.next();
    this.destroySubject.complete();
    clearInterval(this.intervalId)
  }
}
