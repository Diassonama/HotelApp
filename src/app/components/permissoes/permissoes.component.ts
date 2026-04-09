import { Component, Injector, OnInit } from '@angular/core';
import {
  FormArray,
  FormBuilder,
  FormControl,
  FormGroup,
  Validators,
} from '@angular/forms';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { PerfilService, MenuService, MenuItemService } from '@service/index';
import { BasePage } from '@shared/base-page';
import { Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';
import { CommandWrapper, CommandItem } from '@core/models';
import { MatCheckboxChange } from '@angular/material/checkbox';


@Component({
  selector: 'app-permissoes',
  templateUrl: './permissoes.component.html',
  styleUrls: ['./permissoes.component.scss'],
})
export class PermissoesComponent extends BasePage implements OnInit {
  [x: string]: any;
  private destroySubject: Subject<void> = new Subject();
  allSelected: boolean = false;
  constructor(
    injector: Injector,
    public activeModal: NgbActiveModal,
    private _formBuilder: FormBuilder,
    private menuService: MenuService,
    private menuItemService: MenuItemService,
    private perfilService: PerfilService
  ) {
    super(injector);
  }

  AcessoForm = this._formBuilder.group({
    Perfil: ['', Validators.required],
    Acessos: new FormArray([]),
  });

  perfil: any[] = [];
  acesso: any[] = [];
  isMasterSel: boolean;
  categoryList: any;
  checkedCategoryList: any;
  itemMenu: { MenuId: any; RoleId: [] }[] = [];
  // private _unsubscribeAll: Subject<any>;
  response: CommandWrapper[] = [];
  command: CommandItem;
  ngOnInit(): void {
    this.listaPerfil();
    this.loadacesso('0');

    this.AcessoForm.get('Perfil')?.valueChanges.subscribe((data) =>

     { console.log(data)

      this.loadacesso(data)}
    );
  }


  loadacesso(id: any) {
    this.menuService
      .loadAcesso(id)
      .pipe(takeUntil(this.destroySubject))
      .subscribe((acesso: any) => {
        this.acesso = acesso.data;

        this.itemMenu = [];
        for (var i = 0; i < this.acesso.length; i++) {
          if (this.acesso[i].check) {
            this.itemMenu.push({
              MenuId: this.acesso[i].idMenu,
              RoleId: this.AcessoForm.get('Perfil')?.value,
            });
            this.response.push({
              command: [
                {
                  menuId: this.acesso[i].idMenu,
                  roleId: this.AcessoForm.get('Perfil')?.value,
                },
              ],
            });
          }
        }
      });
  }

  onCheckboxChange(idMenu: number, event: MatCheckboxChange) {
     const item = this.acesso.find(a => a.idMenu === idMenu);
      console.log(item);
     console.log(item.idMenu);
     console.log(event.checked);

    console.log(event);
    //if (event.target.checked) {
    if (event.checked) {
      this.itemMenu.push({
        MenuId: item.idMenu,
        RoleId: this.AcessoForm.get('Perfil')?.value,
      });

      this.response.push({
        command: [
          { menuId: idMenu, roleId: this.AcessoForm.get('Perfil')?.value },
        ],
      });
      /*  this.response[0].command.push({ menuId : idMenu , roleId: this.AcessoForm.get('Perfil')?.value });

      console.log(this.response);
 */
    } else {
      let index = this.itemMenu.findIndex((x) => x.MenuId == idMenu);
      this.itemMenu.splice(index, 1);
      // let ind = index;

      const idx = this.response.findIndex((item) =>
        item.command.some((command) => command.menuId === idMenu)
      );

      /*  const idx = this.response.findIndex((x)=> x.command.menuId ===idMenu);*/

      this.response.splice(idx, 1);
    }
  }

  Submit() {
    this.menuItemService
      .create(this.itemMenu)
      .pipe(takeUntil(this.destroySubject))
      .subscribe(
        (response: any) => {
          this.showMessage(
            'Sucesso',
            'Menu adicionado(s) com sucesso',
            'success'
          ).then(() => this.activeModal.close('Save click'));
        },
        (error: any) => {
          this.showMessage(
            'Erro',
            'Ocorreu um erro ao adicionar menu Tente novamente',
            'error'
          ).then(() => this.activeModal.close('Save click'));
        }
      );
  }

  // Select/deselect all permissions
  selectAll(): void {
    this.allSelected = !this.allSelected;
    for (let i = 0; i < this.acesso.length; i++) {
      this.acesso[i].check = this.allSelected;
    }
  }

  listaPerfil() {
    this.perfilService
      .loadAll({})
      .pipe(takeUntil(this.destroySubject))
      .subscribe((data: any) => {
        this.perfil = data.data;
      });
  }

  // Get count of selected permissions
  getSelectedCount(): number {
    return this.acesso.filter(ac => ac.check).length;
  }

  // Track by function for better performance
  trackByFn(index: number, item: any): any {
    return item.idMenu || index;
  }

  // Toggle individual permission
  togglePermission(idMenu: any): void {
    const permission = this.acesso.find(ac => ac.idMenu === idMenu);
    if (permission) {
      permission.check = !permission.check;
      this.updateAllSelectedState();
    }
  }

  // Update the "all selected" state
  updateAllSelectedState(): void {
    this.allSelected = this.acesso.length > 0 && this.acesso.every(ac => ac.check);
  }

  // Get module icon based on name
  getModuleIcon(moduleName: string): string {
    const iconMap: { [key: string]: string } = {
      'Dashboard': 'dashboard',
      'Usuários': 'people',
      'Perfis': 'admin_panel_settings',
      'Relatórios': 'assessment',
      'Configurações': 'settings',
      'Segurança': 'security',
      'Hotel': 'hotel',
      'Reservas': 'event_available',
      'Financeiro': 'attach_money',
      'Clientes': 'person',
      'Quartos': 'meeting_room',
      'default': 'extension'
    };
    return iconMap[moduleName] || iconMap['default'];
  }

  // Get module icon class for styling
  getModuleIconClass(moduleName: string): string {
    const classMap: { [key: string]: string } = {
      'Dashboard': 'dashboard',
      'Usuários': 'users',
      'Perfis': 'settings',
      'Relatórios': 'reports',
      'Configurações': 'settings',
      'Segurança': 'security',
      'default': 'default'
    };
    return classMap[moduleName] || classMap['default'];
  }

  // Select permissions by category
  selectByCategory(category: string): void {
    switch (category) {
      case 'admin':
        this.acesso.forEach(ac => {
          if (['Perfis', 'Usuários', 'Configurações', 'Segurança'].includes(ac.nome)) {
            ac.check = true;
          }
        });
        break;
      case 'user':
        this.acesso.forEach(ac => {
          if (['Dashboard', 'Clientes', 'Reservas'].includes(ac.nome)) {
            ac.check = true;
          }
        });
        break;
      case 'report':
        this.acesso.forEach(ac => {
          if (['Relatórios', 'Financeiro'].includes(ac.nome)) {
            ac.check = true;
          }
        });
        break;
    }
    this.updateAllSelectedState();
  }

  /*   ngOnDestroy(): void
    {
        // Unsubscribe from all subscriptions
      //  this._unsubscribeAll.next();
      //  this._unsubscribeAll.complete();
    } */

  ngOnDestroy() {
    // Unsubscribe from all observables
    this.destroySubject.next();
    this.destroySubject.complete();
  }
}
