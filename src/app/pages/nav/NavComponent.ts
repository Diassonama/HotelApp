import { BreakpointObserver } from '@angular/cdk/layout';
import { Component, OnInit, Injector, ViewChild, HostListener } from '@angular/core';
import { MatSidenav } from '@angular/material/sidenav';
import { Router } from '@angular/router';
import { delay, takeUntil } from 'rxjs/operators';
import { Observable, Subject } from 'rxjs';
import { AuthService } from '@service/auth/auth.service';
import { BasePage } from '@shared/base-page';
import { UtilsService, SerialService, MenuService, ParamService, AlertService, CheckinService, MenuItemService, ReportServerService } from '@service/index';
import { User, SerialSistema ,usuariologado,MenuItem, MovimentoCaixa } from '@core/models/index';
import { ModalDismissReasons, NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { CaixaPesquisaComponent } from '@component/caixa-pesquisa/caixa-pesquisa.component';
import { SegundaviareciboComponent } from '@component/segundaviarecibo/segundaviarecibo.component';
import { NotadehospedagemComponent } from '@component/notadehospedagem/notadehospedagem.component';
import { RelatorioPesquisaComponent } from '@component/relatorio-pesquisa/relatorio-pesquisa.component';
import { CaixaServicoComponent } from '@component/relatorio-pesquisa/caixa-servico/caixa-servico.component';
import { ResumoClasseComponent } from '@component/relatorio-pesquisa/resumo-classe/resumo-classe.component';
import { DemostrativoMensalComponent } from '@component/relatorio-pesquisa/demostrativo-mensal/demostrativo-mensal.component';
import { BalancoComponent } from '@component/relatorio-pesquisa/balanco/balanco.component';
import { AlunoConfirmaMatriculaComponent } from '@component/relatorio-pesquisa/aluno-confirma-matricula/aluno-confirma-matricula.component';
import { TooltipPosition } from '@shared/tooltip/tooltip.enums';
import { PesquisaAlunoDividaTurmaComponent } from '@component/relatorio-pesquisa/pesquisa-aluno-divida-turma/pesquisa-aluno-divida-turma.component';
import { PesquisaCartaDevedorComponent } from '@component/relatorio-pesquisa/pesquisa-carta-devedor/pesquisa-carta-devedor.component';
import { CONSTS } from '@shared/const';
import { MiniPautaComponent } from '@component/relatorio-pesquisa/mini-pauta/mini-pauta.component';
import { MiniPautaGeralComponent } from '@component/relatorio-pesquisa/mini-pauta-geral/mini-pauta-geral.component';
import { PautaComponent } from '@component/relatorio-pesquisa/pauta/pauta.component';
import { UsersService } from 'app/core/services';
import { CaixaFechamentoUsuarioComponent } from '@component/caixa-fechamento-usuario/caixa-fechamento-usuario.component';
import { TenantThemeService } from '../../core/services/tenant-theme.service';
import { ThemeOption, ThemeType, UserThemePreference } from '../../core/models/tenant-theme.interface';
import { ReciboService } from '@core/services/recibo.service';

export interface PeriodoFiltro {
  dataInicio?: string | Date;
  dataFim?: string | Date;
}


@Component({
  selector: 'app-nav',
  templateUrl: './nav.component.html',
  styleUrls: ['./nav.component.scss'],
})
export class NavComponent extends BasePage implements OnInit {
  [x: string]: any;
  @ViewChild(MatSidenav) sidenav!: MatSidenav;


  private initializeThemePreferences(): void {
    this.themeOptions = this.tenantThemeService.getThemeOptions();
    const localPreference = this.tenantThemeService.getUserThemePreferenceLocal();
    const layoutColors = this.tenantThemeService.getLayoutColorsPreferenceLocal();
    this.toolbarColor = layoutColors.toolbarColor;
    this.sidebarColor = layoutColors.sidebarColor;

    if (localPreference) {
      this.selectedThemeType = localPreference.theme;
      this.tenantThemeService.restoreThemeFromLocalPreference();
      return;
    }

    const currentTheme = this.tenantThemeService.getCurrentTheme();
    this.selectedThemeType = currentTheme.name as ThemeType;
  }

  applyThemeSelection(themeType: ThemeType): void {
    this.selectedThemeType = themeType;
    const localUserId = localStorage.getItem('USER_ID') || this.usuario || 'default-user';
    this.tenantThemeService.applyThemeByType(themeType, true, String(localUserId));
  }

  isThemeSelected(themeType: ThemeType): boolean {
    return this.selectedThemeType === themeType;
  }

  getThemePalette(theme: ThemeOption): string {
    return `linear-gradient(90deg, ${theme.palette.join(',')})`;
  }

  buildThemePreferencePayloadForFutureTable(): UserThemePreference {
    const localUserId = localStorage.getItem('USER_ID') || this.usuario || 'default-user';
    return this.tenantThemeService.buildUserThemePreference(String(localUserId), this.selectedThemeType);
  }

  applyCustomLayoutColors(): void {
    this.tenantThemeService.applyCustomLayoutColors(this.toolbarColor, this.sidebarColor, true);
  }

  resetLayoutToDefaultColors(): void {
    this.toolbarColor = '#ffffff';
    this.sidebarColor = '#161b22';
    this.tenantThemeService.resetLayoutColorsToDefaultBlack(true);
  }
  //user : User;
  _serial: SerialSistema;
  titulo: any;
  perc: any;
  usuario: any;
  userRoutes: any[] = [];
  result: any;
  closeResult = '';
  anolectivo: any;

  user: Observable<User>;
  private destroySubject: Subject<void> = new Subject();
  constructor(
    injector: Injector,
    private observer: BreakpointObserver,
    private router: Router,
    public _utilSrvcs: UtilsService,
    private reportService: ReportServerService,
    public _authSrvcs: AuthService,
    public userService: UsersService,
    private param: ParamService,
    private modalService: NgbModal,
    private serial: SerialService,
    private menuService: MenuService,
    private checkInService: CheckinService,
    private menuItemService: MenuItemService,
    private tenantThemeService: TenantThemeService,
    // private snackBar: MatSnackBar,
    private alertService: AlertService,
    private routerCtrl: Router,
      private reciboService: ReciboService
  ) {
    super(injector);
   // this.loadMenu();
    this.themeOptions = [];
    this.selectedThemeType = ThemeType.DEFAULT;

  }


Id=2025;
  movimentoCaixa: MovimentoCaixa = {
   DataFim: new Date(),
    DataInicio: new Date(),
    Perfil: "",
    Usuario: ""

  };

  changeMode(mode: 'side' | 'over' | 'push') {
    this.sidenavMode = mode;
    this.sidenavOpen = mode !== 'over'; // Close sidenav if in "over" mode
  }

  title = 'GHotel - Software de Gestão de Hotel';
  perfil?: string;
  TooltipPosition: typeof TooltipPosition = TooltipPosition;
  countdown: number = 60;
  intervalId: any;
  x = 0;
  y = 0;
  coordinates = "";
  permissao: boolean = false;
  @HostListener('mousemove', ['$event'])
  onMouseMove($event: MouseEvent): void {
    this.x = $event.clientX;
    this.y = $event.clientY;
    this.coordinates = `${this.x},${this.y}`;
  }
  sidenavMode: 'side' | 'over' | 'push' = 'side';
  sidenavOpen: boolean = true;
  isCollapsed = false;
  isSidenavOpen = true;
  nome: any;
  usuarioLogado: usuariologado[] = [];
  Empresa;
  menuItems: MenuItem[] = [];
  themeOptions: ThemeOption[] = [];
  selectedThemeType: ThemeType = ThemeType.DEFAULT;
  themeType = ThemeType;
  toolbarColor = '#ffffff';
  sidebarColor = '#161b22';

  openSidenav(): void {
    if (!this.isSidenavOpen) {
      this.isSidenavOpen = true;
    }
  }
  openSidenav2(): void {
    if (!this.isCollapsed) {
      this.isCollapsed = true;
    }
  }
  toggleSidenav(): void {
    this.isSidenavOpen = !this.isSidenavOpen;
    console.log('florindo togle');

  }
  toggleSidenav2() {
    this.isCollapsed = !this.isCollapsed;
  }
  toggleCollapse() {
    this.isCollapsed = !this.isCollapsed;
  }

  // Fecha o sidenav ao retirar o mouse
  closeSidenav(): void {
    // this.isSidenavOpen = false;
    /*  if (this.isSidenavOpen) {
       this.isSidenavOpen = false;
     } */
    this.isSidenavOpen = !this.isSidenavOpen;
  }

  // Alterna o estado do sidenav ao clicar no botão
  ngOnInit(): void {
    this.user = this._authSrvcs.currentUser$;
    const encodedPermission = localStorage.getItem(CONSTS.USER_PERMITION_LABEL) || '';
    this.perfil = encodedPermission ? atob(encodedPermission).toString().trim() : '';
    this.usuario = localStorage.getItem(CONSTS.USER_NAME)
    this.checkInService.startChecking();
    this.initializeThemePreferences();

    this.movimentoCaixa = {
     DataInicio: (() => {
        const DataInicio = new Date();
        DataInicio.setDate(DataInicio.getDate() - 1);
        return DataInicio;
      })(),
      DataFim: new Date(),

     /*  DataFim: (() => {
        const dataFim = new Date();
        dataFim.setDate(dataFim.getDate() + 1);
        return dataFim;
      })(), */
      Perfil : this.perfil,
      Usuario:this.usuario
    }
    console.log(this.movimentoCaixa);
   //   this.getAllUsers();

      if(this._authSrvcs.hasLogedUser()){
      this.loadParam();
      this.getSerial();
      this.loadMenu();

      this._authSrvcs.updatemenu.subscribe((res: any) => {
        this.loadMenu();
        console.log(res);


      });


    }

    /*   this.startTimer(); */


    // this.loadMenu();


  }

    // =========================
  // RECIBO E NOTA HOSPEDAGEM
  // =========================
  obterReciboPdf(checkinId: number): Observable<Blob> {
    return this.http.get(`${this.apiUrl}/checkout/${checkinId}/download`, {
      responseType: 'blob'
    });
  }

  obterNotaHospedagemPdf(checkinId: number): Observable<Blob> {
    return this.http.get(`${this.apiUrl}/nota-hospedagem/${checkinId}/download`, {
      responseType: 'blob'
    });
  }


 // ===============
  // ACOES DE ABRIR
  // ===============
  abrirRecibo(checkinId: number): void {
    this.obterReciboPdf(checkinId).subscribe({
      next: (blob) => this.abrirBlob(blob),
      error: (error) => console.error('Erro ao abrir recibo', error)
    });
  }

  abrirNotaHospedagem(checkinId: number): void {
    this.obterNotaHospedagemPdf(checkinId).subscribe({
      next: (blob) => this.abrirBlob(blob),
      error: (error) => console.error('Erro ao abrir nota de hospedagem', error)
    });
  }

  abrirHistorico(): void {
    this.reciboService.abrirHistorico()
  }

  abrirGovernancaArrumacao(): void {
    this.reciboService.obterGovernancaArrumacaoPdf().subscribe({
      next: (blob) => this.abrirBlob(blob),
      error: (error) => console.error('Erro ao abrir governanca-arrumacao', error)
    });
  }


  abrirVistoriaQuartos(): void {
    this.reciboService.abrirVistoriaQuartos();
  }

  baixarVistoriaQuartos(): void {
  this.reciboService.baixarVistoriaQuartos();
}

  /*   abrirNotaHospedagem(checkinId: number): void {
    this.reciboService.abrirNotaHospedagem(checkinId);
  } */

  abrirMovimentoDiario(filtro?: PeriodoFiltro): void {
    this.reciboService.obterMovimentoDiarioPdf(filtro).subscribe({
      next: (blob) => this.abrirBlob(blob),
      error: (error) => console.error('Erro ao abrir movimento-diario', error)
    });
  }

  abrirMovimentoCaixa(filtro?: PeriodoFiltro): void {
    this.reciboService.obterMovimentoCaixaPdf(filtro).subscribe({
      next: (blob) => this.abrirBlob(blob),
      error: (error) => console.error('Erro ao abrir movimento-caixa', error)
    });
  }

// =================
  // ACOES DE DOWNLOAD
  // =================
/*   baixarRecibo(checkinId: number): void {
    this.obterReciboPdf(checkinId).subscribe({
      next: (blob) => this.baixarBlob(blob, [Recibo_Checkin_${checkinId}.pdf](http://_vscodecontentref_/0)),
      error: (error) => console.error('Erro ao baixar recibo', error)
    });
  }

  baixarNotaHospedagem(checkinId: number): void {
    this.obterNotaHospedagemPdf(checkinId).subscribe({
      next: (blob) => this.baixarBlob(blob, [Nota_Hospedagem_Checkin_${checkinId}.pdf](http://_vscodecontentref_/1)),
      error: (error) => console.error('Erro ao baixar nota de hospedagem', error)
    });
  } */

  baixarHistorico(): void {
    this.obterHistoricoPdf().subscribe({
      next: (blob) => this.baixarBlob(blob, this.nomeComData('Historico_Ocupacao')),
      error: (error) => console.error('Erro ao baixar historico', error)
    });
  }

  baixarGovernancaArrumacao(): void {
    this.obterGovernancaArrumacaoPdf().subscribe({
      next: (blob) => this.baixarBlob(blob, this.nomeComData('Governanca_Arrumacao')),
      error: (error) => console.error('Erro ao baixar governanca-arrumacao', error)
    });
  }


  baixarMovimentoDiario(filtro?: PeriodoFiltro): void {
    this.obterMovimentoDiarioPdf(filtro).subscribe({
      next: (blob) => this.baixarBlob(blob, this.nomeComData('Movimento_Diario')),
      error: (error) => console.error('Erro ao baixar movimento-diario', error)
    });
  }
  baixarMovimentoCaixa(filtro?: PeriodoFiltro): void {
    this.obterMovimentoCaixaPdf(filtro).subscribe({
      next: (blob) => this.baixarBlob(blob, this.nomeComData('Movimento_Caixa')),
      error: (error) => console.error('Erro ao baixar movimento-caixa', error)
    });
  }




  handleAction(action?: string): void {
    if (action) {
      console.log('Ação do menu:', action);
      // Adicione aqui a lógica para executar a ação do menu
    }
  }

getAllUsers(){
  this.userService.loadAll({})
    .pipe(takeUntil(this.destroySubject))
    .subscribe((res:any)=>{
      console.log(res.data);
    }, (err)=>{
      console.log(err);
    }

  );
}




  getSerial(): void {
    this.serial.loadAll({})
      .pipe(takeUntil(this.destroySubject))
      .subscribe({
        next: (response: any) => {
          if (!response) {
            console.warn('Resposta da API está vazia ou inválida:', response);
            return;
          }

          const prazo = response?.prazo;
          const contador = response?.contador;

          if (prazo == null || contador == null) {
            console.error('Os campos "prazo" ou "contador" estão ausentes na resposta:', response);
            return;
          }

          try {
            localStorage.setItem(CONSTS.PRAZO, String(prazo));
            localStorage.setItem(CONSTS.CONTADOR, String(contador));
          //  console.log('Dados salvos no localStorage:', { prazo, contador });
          } catch (error) {
            console.error('Erro ao salvar dados no localStorage:', error);
          }

          this._serial = response;

          // Cálculo com validação para evitar divisão por zero
          this.perc = prazo - contador;
          this.result = prazo > 0 ? (100 * this.perc) / prazo : 0;

          this.titulo = this.formatSubtitle(this.result);

/*           console.group('Resultado do getSerial');
          console.log('Prazo:', prazo);
          console.log('Contador:', contador);
          console.log('Perc:', this.perc);
          console.log('Resultado (%):', this.result);
          console.log('Título formatado:', this.titulo);
          console.groupEnd(); */
        },
        error: (err) => {
          console.error('Erro ao carregar serial:', err);
        }
      });
  }


/*   loadParam() {
    this.param.loadAll({}).pipe(takeUntil(this.destroySubject)).subscribe((response: any) => {
      this.anolectivo = response.data[0].DataInicio;
      this.Empresa = response.data[0].nomeEmpresa
    });
  } */
  loadParam(): void {
    this.param.loadAll({})
      .pipe(takeUntil(this.destroySubject))
      .subscribe({
        next: (response: any) => {
          if (response?.data?.length > 0) {
            const firstParam = response.data[0]; // Facilita a reutilização
            this.anolectivo = firstParam?.dataInicio || 'Data não disponível';
            this.Empresa = firstParam?.nomeEmpresa || 'Nome da empresa não disponível';
          //  console.log('Parâmetros carregados:', { anolectivo: this.anolectivo, Empresa: this.Empresa });
          } else {
            console.warn('Resposta não contém dados válidos:', response);
          }
        },
        error: (err) => {
          console.error('Erro ao carregar parâmetros:', err);
        }
      });
  }




  getUsuarioLogado(): void {
    this._authSrvcs.getUsuariologado().subscribe({
      next: (data: usuariologado[]) => {
        this.usuarioLogado = data;
        console.log('Usuários logados:', this.usuarioLogado);
      },
      error: (err) => {
        console.error('Erro ao buscar usuários logados:', err);
      }
    });
  }

/*   loadMenu() {
    const role = localStorage.getItem('USER_PERMITION');
    console.log(role);
    console.log(atob(role));


    this.menuService.menuByRole(atob(role)).pipe(takeUntil(this.destroySubject)).subscribe((res: any) => {
      this.userRoutes = res.data;
    });
  } */
  loadMenu(): void {
    const encodedRole = localStorage.getItem('USER_PERMITION');

    if (!encodedRole) {
      console.warn('Nenhuma permissão encontrada no localStorage.');
      return;
    }

    let role: string;
    try {
      role = atob(encodedRole); // Decodifica a permissão
    } catch (error) {
      console.error('Erro ao decodificar a permissão do usuário:', error);
      return;
    }

/*     console.group('Carregando Menu');
    console.log('Permissão codificada:', encodedRole);
    console.log('Permissão decodificada:', role);
    console.groupEnd(); */
    this.perfil = role;


    this.menuItemService.loadMenuRelatorio(this.perfil).subscribe({
      next: (data: any) => {
        this.menuItems = data;
      },
      error: (err) => {
        console.error('Erro ao carregar menus:', err);
      }
    });

    this.menuService.menuByRole(role).pipe(
      takeUntil(this.destroySubject)
    ).subscribe({
      next: (res: any) => {
        this.userRoutes = res?.data || [];
       // console.log('Rotas carregadas:', this.userRoutes);
      },
      error: (err) => {
        console.error('Erro ao carregar o menu:', err);
      }
    });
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

  fechamentoCaixa(){
    this.reportService.fechamentoCaixa(this.movimentoCaixa).subscribe((response: Blob | MediaSource) => {
      const fileURL = URL.createObjectURL(response);

         window.open(fileURL);

    }, (error: any) => {
      console.log('Error create employee', error);
      this.showMessage('Erro', 'Ocorreu um erro ao gerar o relatório, Tente novamente', 'error').then(() => this.activeModal.close('Save click'));
    });
  }

  listaOcupacao(){
    this.reportService.listaOcup(2025).subscribe((response: Blob | MediaSource) => {
      const fileURL = URL.createObjectURL(response);

         window.open(fileURL);

    }, (error: any) => {
      console.log('Error create employee', error);
      this.showMessage('Erro', 'Ocorreu um erro ao gerar o relatório, Tente novamente', 'error').then(() => this.activeModal.close('Save click'));
    });
  }
  listaArrumacao(){
    this.reportService.listaArrumacao().subscribe((response: Blob | MediaSource) => {
      const fileURL = URL.createObjectURL(response);

         window.open(fileURL);

    }, (error: any) => {
      console.log('Error create employee', error);
      this.showMessage('Erro', 'Ocorreu um erro ao gerar o relatório, Tente novamente', 'error').then(() => this.activeModal.close('Save click'));
    });
  }

  roomRack(){
    this.reportService.roomRack().subscribe((response: Blob | MediaSource) => {
      const fileURL = URL.createObjectURL(response);

         window.open(fileURL);

    }, (error: any) => {
      console.log('Error create employee', error);
      this.showMessage('Erro', 'Ocorreu um erro ao gerar o relatório, Tente novamente', 'error').then(() => this.activeModal.close('Save click'));
    });
  }

  resumoClasse(tipo: any) {
    this.openModal(ResumoClasseComponent, 'md', {}, { Tipo: tipo });
  }

  pesquisaMovimento() {
    this.modalService.open(CaixaPesquisaComponent, {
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

  fechamentoPorUsuario() {
    this.modalService.open(CaixaFechamentoUsuarioComponent, {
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

  segundaViaRecibo() {
    this.modalService.open(SegundaviareciboComponent, {
      ariaLabelledBy: 'modal-basic-title',
      size: 'md',
      backdrop: 'static',
      keyboard: false
    })
    .result.then((result) => {
      this.closeResult = `Closed with: ${result}`;
      console.log('Segunda via recibo modal result:', this.closeResult);
    },
      (reason) => {
        this.closeResult = `Dismissed ${this.getDismissReason(reason)}`;
        console.log('Segunda via recibo modal dismissed:', this.closeResult);
      }
    );
  }

  notaDeHospedagem() {
    this.modalService.open(NotadehospedagemComponent, {
      ariaLabelledBy: 'modal-basic-title',
      size: 'md',
      backdrop: 'static',
      keyboard: false
    })
    .result.then((result) => {
      this.closeResult = `Closed with: ${result}`;
      console.log('Nota de hospedagem modal result:', this.closeResult);
    },
      (reason) => {
        this.closeResult = `Dismissed ${this.getDismissReason(reason)}`;
        console.log('Nota de hospedagem modal dismissed:', this.closeResult);
      }
    );
  }


/*   miniPauta() {
    this.modalService.open(MiniPautaComponent, {
      ariaLabelledBy: 'modal-basic-title', size: 'md',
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
  } */

 /*  miniPautaGeral() {
    this.modalService.open(MiniPautaGeralComponent, {
      ariaLabelledBy: 'modal-basic-title', size: 'md',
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
  } */



  pesquisaRelatorio() {
    this.modalService.open(RelatorioPesquisaComponent, {
      ariaLabelledBy: 'modal-basic-title', size: 'md',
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




  balanco1() {
    this.modalService.open(BalancoComponent, {
      ariaLabelledBy: 'modal-basic-title', size: 'md',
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

  resumoClasse1(tipo: any) {
    const modalref = this.modalService.open(ResumoClasseComponent, {
      ariaLabelledBy: 'modal-basic-title', size: 'md',
    });
    modalref.componentInstance.Tipo = tipo;
    modalref.result.then((result) => {
      this.closeResult = `Closed with: ${result}`;
      console.log('Modal close result', this.closeResult);
    },
      (reason) => {
        this.closeResult = `Dismissed ${this.getDismissReason(reason)}`;
        console.log('Modal close result', this.closeResult);
      }
    );
  }

  demostrativo(tipo: string) {
    const modalref = this.modalService.open(DemostrativoMensalComponent, { ariaLabelledBy: 'modal-basic-title', size: 'md' });
    modalref.componentInstance.Tipo = tipo;
    modalref.result.then((result) => {
      this.closeResult = `Closed with: ${result}`;
      console.log('Modal close result', this.closeResult);
    },
      (reason) => {
        this.closeResult = `Dismissed ${this.getDismissReason(reason)}`;
        console.log('Modal close result', this.closeResult);
      }
    );
  }

  alunoMatriculados(tipo: string) {
    const modalref = this.modalService.open(AlunoConfirmaMatriculaComponent, { ariaLabelledBy: 'modal-basic-title', size: 'md' });
    modalref.componentInstance.Tipo = tipo;
    var title;
    if (tipo == '1') {
      title = 'Lista de Inquilinos';
    } else if (tipo = '2') {
      title = 'Lista de Inquilinos que Confirmarm';
    } else if (tipo = '2') {
      title = 'Lista de Inquilinos que não Confirmarm';
    }

    modalref.componentInstance.Titulo = title;

    modalref.result.then((result) => {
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

  formatSubtitle(percent: number) {
    if (percent >= 100) {
      return 'A sua lincença expirou';
      /*  }else if(percent >= 50){
         return "Half" */
    } else if (percent == 99) {
      return 'A sua Lincênça termina Hoje';
    } else if (percent == 98) {
      return 'A sua Lincênça termina amanhã';
    } else {
      return 'Lincênça termina em ' + this._serial.contador + ' dias';
    }
  }

  ngAfterViewInit() {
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
  }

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
    clearInterval(this.intervalId);
    this.checkInService.stopChecking();
  }
}
