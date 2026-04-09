import { Component, EventEmitter, Injector, Input, OnInit, Output, PipeTransform, ViewChild, AfterViewInit } from '@angular/core';
import { BasePage } from '../../../shared/base-page';
import { Menu2Service } from '../../../core/services/menu2.service';
import { MenuService } from '../../../core/services/menu.service';
import { Menu } from '../../../core/models/index';
import { Observable, Subject, empty } from 'rxjs';
import { catchError, map, startWith, takeUntil } from 'rxjs/operators';
import { FormControl } from '@angular/forms';
import { DecimalPipe } from '@angular/common';
import { ModalDismissReasons, NgbActiveModal, NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { MenuFormComponent } from '../menu-form/menu-form.component';
import { MatTableDataSource } from '@angular/material/table';
import { MatPaginator } from '@angular/material/paginator';
import { MatSort } from '@angular/material/sort';




@Component({
  selector: 'app-menu-list',
  templateUrl: './menu-list.component.html',
  styleUrls: ['./menu-list.component.scss'],
})
export class MenuListComponent extends BasePage implements OnInit, AfterViewInit {
  [x: string]: any;
  private destroySubject: Subject<void> = new Subject();

  @ViewChild(MatPaginator) paginator!: MatPaginator;
  @ViewChild(MatSort) sort!: MatSort;

  constructor(injector: Injector, private menuService: Menu2Service,public activeModal: NgbActiveModal,
    public pipe: DecimalPipe, private modalService: NgbModal,private menuService2: MenuService) {
    super(injector);
  }
  menu: Menu[] = [];
  error$ = new Subject<boolean>();
  public page = 1;
  public pageSize = 5;
  @Input() selected : string;

  localMenu : Menu[] = [];
  collectionSize = 0;
  closeResult = '';

  // Propriedades Material Design
  dataSource = new MatTableDataSource<Menu>([]);
  displayedColumns: string[] = ['id', 'nome', 'path', 'preIcon', 'postIcon', 'acoes'];
  selectedMenu: Menu | null = null;


  ngOnInit(): void {
    this.lista();
  }

  ngAfterViewInit(): void {
    // Configurar paginator e sort após a view ser inicializada
    this.dataSource.paginator = this.paginator;
    this.dataSource.sort = this.sort;

    // Configurar pageSize inicial
    if (this.paginator) {
      this.paginator.pageSize = this.pageSize;
    }
  }

  lista() {
    console.log('Iniciando carregamento de menus...');

    // Usando MenuService com loadAll que é a função correta para listar menus
    this.menuService2.loadAll({}).pipe(takeUntil(this.destroySubject)).subscribe(
      (data: any) => {
        console.log('Resposta completa da API:', data);
        console.log('Tipo da resposta:', typeof data);
        console.log('É array?:', Array.isArray(data));

        // Verificar diferentes estruturas possíveis
        let menuData;

        if (Array.isArray(data)) {
          // Se data já é um array
          menuData = data;
          console.log('Dados são array direto:', menuData);
        } else if (data && data.data && Array.isArray(data.data)) {
          // Se os dados estão em data.data
          menuData = data.data;
          console.log('Dados estão em data.data:', menuData);
        } else if (data && Array.isArray(data.result)) {
          // Se os dados estão em data.result
          menuData = data.result;
          console.log('Dados estão em data.result:', menuData);
        } else if (data && Array.isArray(data.value)) {
          // Se os dados estão em data.value
          menuData = data.value;
          console.log('Dados estão em data.value:', menuData);
        } else {
          console.log('Estrutura de dados não reconhecida:', data);
          console.log('Tentando usar data diretamente...');
          menuData = data || [];
        }

        console.log('Menu data final processado:', menuData);
        console.log('Quantidade de menus:', menuData.length);

        if (menuData.length > 0) {
          console.log('Primeiro menu:', menuData[0]);
          console.log('Propriedades do primeiro menu:', Object.keys(menuData[0]));
        }

        this.menu = menuData;
        this.localMenu = menuData;
        this.dataSource.data = menuData;

        // Reconfigurar paginação após carregar dados
        if (this.paginator) {
          this.dataSource.paginator = this.paginator;
          this.paginator.pageSize = this.pageSize;
        }
        if (this.sort) {
          this.dataSource.sort = this.sort;
        }

        console.log('DataSource atualizado:', this.dataSource.data);
        console.log('DataSource length:', this.dataSource.data.length);

        if (this.localMenu && this.localMenu.length) {
          this.collectionSize = this.localMenu.length;
          console.log('Total de menus carregados:', this.collectionSize);
        } else {
          console.log('Nenhum menu encontrado após processamento');
        }
      },
      (error: any) => {
        console.error('Erro ao carregar menus:', error);
        console.error('Status do erro:', error.status);
        console.error('Mensagem do erro:', error.message);
        console.error('Erro completo:', error);
      }
    );
  }

  applyFilter(filterValue: string) {
    let filterValueLower = filterValue.toLowerCase();
    if(filterValue === '' ) {
        this.dataSource.data = this.localMenu;
    }
    else {
      const filteredMenu = this.localMenu.filter((menu) =>
        (menu.Nome && menu.Nome.toLowerCase().includes(filterValueLower)) ||
        (menu.Path && menu.Path.toLowerCase().includes(filterValueLower))
      );
      this.dataSource.data = filteredMenu;
    }

    // Reset paginação para primeira página após filtro
    if (this.paginator) {
      this.paginator.firstPage();
    }
  }

  onPageSizeChange() {
    // Atualizar o pageSize do paginator quando o usuário mudar o valor
    if (this.paginator) {
      this.paginator.pageSize = this.pageSize;
      this.paginator.firstPage();
    }
  }

 delete(id: any) {
  this.showLoadingView();
  this.menuService2.delete(id).pipe(takeUntil(this.destroySubject)).subscribe((response: any) => {
      this.showMessage('Sucesso', 'Menu apagado com sucesso', 'success').then(()=> this.activeModal.close('Update click'));
  }, (error: any) => {
    this.showMessage('Erro', 'Ocorreu um erro ao apagar Menu, Tente novamente', 'error').then(()=> this.activeModal.close('Update click'));
  });
}

  onAdd() {
    this.modalService.open(MenuFormComponent, { ariaLabelledBy: 'modal-basic-title', size: 'lg' }).result.then((result) => {
      this.closeResult = `Closed with: ${result}`;
      console.log('Modal close result', this.closeResult);
      this.lista();

    }
     , (reason) => {
      this.closeResult = `Dismissed ${this.getDismissReason(reason)}`;
      console.log('Modal close result', this.closeResult);
      this.lista();

    });
  }

  onEdit(employee: any){
    const modalref = this.modalService.open(MenuFormComponent, { ariaLabelledBy: 'modal-basic-title', size: 'lg' });
console.log(employee);

    modalref.componentInstance.dados = employee;
    modalref.componentInstance.isReadOnly = true;
    modalref.result.then((result) => {
      this.closeResult = `Closed with: ${result}`;
      console.log('Modal close result', this.closeResult);
      this.lista();
    }, (reason) => {
      this.closeResult = `Dismissed ${this.getDismissReason(reason)}`;
      console.log('Modal close result', this.closeResult);
      this.lista();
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
