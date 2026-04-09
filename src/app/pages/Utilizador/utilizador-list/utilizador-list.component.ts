import { Component,Injector, Input, OnInit} from '@angular/core';
import { BasePage } from '@shared/base-page';
import { User } from '@core/models/index';
import {  Subject } from 'rxjs';
import { DecimalPipe } from '@angular/common';
import { ModalDismissReasons, NgbActiveModal, NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { PerfilService, UsersService } from '@service/index';
import { UtilizadorFormComponent } from '../utilizador-form/utilizador-form.component';
import { takeUntil } from 'rxjs/operators';

@Component({
  selector: 'app-utilizador-list',
  templateUrl: './utilizador-list.component.html',
  styleUrls: ['./utilizador-list.component.scss']
})
export class UtilizadorListComponent extends BasePage implements OnInit {
  private destroySubject: Subject<void> = new Subject();

  constructor(
    injector: Injector,
    private service: UsersService,
    public pipe: DecimalPipe,
    private modalService: NgbModal,
    private profileService: PerfilService,
    public activeModal: NgbActiveModal
  ) {
    super(injector);
  }

  @Input() selected : string;
  user: any[] = [];
  error$ = new Subject<boolean>();
  public page = 1;
  public pageSize = 5;
  localUser : User[] = [];
  collectionSize = 0;
  closeResult = '';

  // ✅ ADICIONAR PROPRIEDADE CARREGANDO
  carregando = false; // Propriedade que estava faltando

  // Propriedades existentes
  filteredUsers: any[] = [];
  isLoading = false;
  hasFilter = false;
  sortField = '';
  sortDirection: 'asc' | 'desc' = 'asc';

  // Propriedades necessárias
  availableRoles = [];

  // TrackBy function para performance
  trackByUser(index: number, user: any): any {
    return user.id || user.userName;
  }

  // Métodos de estatísticas
  getTotalUsers(): number {
    return this.user?.length || 0;
  }

  getActiveUsers(): number {
    return this.user?.filter(u => u.isActive !== false).length || 0;
  }

  getAdminUsers(): number {
    return this.user?.filter(u => u.userRoles?.[0]?.name?.toLowerCase() === 'admin').length || 0;
  }

  // Métodos de contagem
  getActiveUsersCount(): number {
    if (!this.user) return 0;
    return this.user.filter(u => u.isActive !== false).length;
  }

  getAdminUsersCount(): number {
    if (!this.user) return 0;
    return this.user.filter(u =>
      u.userRoles && u.userRoles.length > 0 &&
      u.userRoles[0].name?.toLowerCase() === 'administrador'
    ).length;
  }

  // Métodos de filtro e ordenação
  applyFilter(event: any): void {
    const filterValue = event.target ? event.target.value?.toLowerCase() : event?.toLowerCase() || '';
    this.hasFilter = filterValue.length > 0;

    if (filterValue === '') {
      this.filteredUsers = [...this.user];
    } else {
      this.filteredUsers = this.user.filter(user =>
        user.userName?.toLowerCase().includes(filterValue) ||
        user.email?.toLowerCase().includes(filterValue) ||
        user.userRoles?.[0]?.name?.toLowerCase().includes(filterValue)
      );
    }
  }

  applyFilter2(filterValue: string) {
    let filterValueLower = filterValue.toLowerCase();
    if(filterValue === '' ) {
        this.lista();
    }
    else {
      this.user = this.localUser.filter((employee) => employee.Utilizador.toLowerCase().includes(filterValueLower))
    }
  }

  filterByRole(role: string): void {
    if (!role) {
      this.filteredUsers = [...this.user];
    } else {
      this.filteredUsers = this.user.filter(user =>
        user.userRoles?.[0]?.name?.toLowerCase() === role.toLowerCase()
      );
    }
    this.hasFilter = !!role;
  }

  sortBy(field: string): void {
    if (this.sortField === field) {
      this.sortDirection = this.sortDirection === 'asc' ? 'desc' : 'asc';
    } else {
      this.sortField = field;
      this.sortDirection = 'asc';
    }

    this.filteredUsers.sort((a, b) => {
      let aValue, bValue;

      if (field === 'userName') {
        aValue = a.userName?.toLowerCase() || '';
        bValue = b.userName?.toLowerCase() || '';
      } else if (field === 'role') {
        aValue = a.userRoles?.[0]?.name?.toLowerCase() || '';
        bValue = b.userRoles?.[0]?.name?.toLowerCase() || '';
      }

      if (aValue < bValue) return this.sortDirection === 'asc' ? -1 : 1;
      if (aValue > bValue) return this.sortDirection === 'asc' ? 1 : -1;
      return 0;
    });
  }

  // Métodos de paginação
  getPaginatedUsers(): any[] {
    const currentUsers = this.filteredUsers.length > 0 ? this.filteredUsers : this.user;
    if (!currentUsers) return [];

    const startIndex = (this.page - 1) * this.pageSize;
    const endIndex = startIndex + this.pageSize;
    return currentUsers.slice(startIndex, endIndex);
  }

  getStartItem(): number {
    const currentUsers = this.filteredUsers.length > 0 ? this.filteredUsers : this.user;
    if (!currentUsers || currentUsers.length === 0) return 0;
    return ((this.page - 1) * this.pageSize) + 1;
  }

  getEndItem(): number {
    const currentUsers = this.filteredUsers.length > 0 ? this.filteredUsers : this.user;
    if (!currentUsers || currentUsers.length === 0) return 0;
    const end = this.page * this.pageSize;
    return end > currentUsers.length ? currentUsers.length : end;
  }

  onPageChange(event: any): void {
    this.page = event.pageIndex + 1;
    this.pageSize = event.pageSize;
  }

  updatePageSize(): void {
    this.page = 1; // Reset para primeira página
  }

  // Métodos de aparência
  getUserAvatarClass(user: any): string {
    if (!user.userRoles || user.userRoles.length === 0) return 'bg-primary';

    const role = user.userRoles[0].name?.toLowerCase();
    switch (role) {
      case 'admin': return 'bg-primary';
      case 'user': return 'bg-info';
      case 'guest': return 'bg-warning';
      default: return 'bg-primary';
    }
  }

  getUserIcon(user: any): string {
    if (!user.userRoles || user.userRoles.length === 0) return 'person';

    const role = user.userRoles[0].name?.toLowerCase();
    switch (role) {
      case 'admin': return 'admin_panel_settings';
      case 'user': return 'person';
      case 'guest': return 'person_outline';
      default: return 'person';
    }
  }

  getRoleClass(user: any): string {
    if (!user.userRoles || user.userRoles.length === 0) return 'user';

    const role = user.userRoles[0].name?.toLowerCase();
    switch (role) {
      case 'administrador': return 'admin';
      case 'hotel': return 'user';
      case 'superadmin': return 'guest';
      default: return 'user';
    }
  }

  getRoleIcon(user: any): string {
    if (!user.userRoles || user.userRoles.length === 0) return 'person';

    const role = user.userRoles[0].name?.toLowerCase();
    switch (role) {
      case 'administrador': return 'settings';
      case 'hotel': return 'person';
      case 'superadmin': return 'person_outline';
      default: return 'person';
    }
  }

  getRoleName(user: any): string {
    if (!user.userRoles || user.userRoles.length === 0) return 'Utilizador';
    return user.userRoles[0].name || 'Utilizador';
  }

  getStatusClass(user: any): string {
    if (user.isActive === false) return 'offline';
    return 'online';
  }

  getStatusText(user: any): string {
    if (user.isActive === false) return 'Inativo';
    return 'Ativo';
  }

  getLastAccess(user: any): string {
    if (!user.lastAccess) return 'Nunca';
    return new Date(user.lastAccess).toLocaleDateString('pt-PT');
  }

  isRecentAccess(lastAccess: string): boolean {
    const now = new Date();
    const accessDate = new Date(lastAccess);
    const diffMinutes = (now.getTime() - accessDate.getTime()) / (1000 * 60);
    return diffMinutes < 15;
  }

  // Métodos de ação
  onView(user: any): void {
    console.log('Ver detalhes:', user);
  }

  onPermissions(user: any): void {
    console.log('Gerir permissões:', user);
  }

  onResetPassword(user: any): void {
    console.log('Reset password:', user);
  }

  onToggleStatus(user: any): void {
    user.isActive = !user.isActive;
    console.log('Toggle status:', user);
  }

  refreshList(): void {
    this.lista();
  }

  exportList(): void {
    console.log('Exportar lista');
  }

  ngOnInit(): void {
    this.lista();
  }

  // ✅ CORRIGIR MÉTODO LISTA COM LOADING STATE
  lista() {
    this.carregando = true; // Iniciar loading
    this.isLoading = true;


    // Carregar perfis do backend ou usar dados fixos
  this.profileService.loadAll({}).subscribe((data: any) => {
      this.availableRoles = data.data || [];
      console.log('Perfis carregados:',data.data[0].name);

    }, error => {
      console.error('Erro ao carregar perfis:', error);

      this.showMessage('Erro', 'Não foi possível carregar os perfis. Tente novamente.', 'error');
    });


    this.service.loadAll({}).pipe(takeUntil(this.destroySubject)).subscribe({
      next: (data: any) => {
        this.user = data.data || [];
        this.localUser = data.data || [];
        this.filteredUsers = [...this.user]; // Inicializar filteredUsers

        if (this.localUser && this.localUser.length) {
          this.collectionSize = this.localUser.length;
        }

        console.log('Dados carregados:', data.data);
      },
      error: (error) => {
        console.error('Erro ao carregar utilizadores:', error);
        this.user = [];
        this.localUser = [];
        this.filteredUsers = [];
      },
      complete: () => {
        this.carregando = false; // Finalizar loading
        this.isLoading = false;
      }
    });
  }

  onAdd() {
    this.modalService.open(UtilizadorFormComponent, {
      ariaLabelledBy: 'modal-basic-title',
      size: 'lg'
    }).result.then((result) => {
      this.closeResult = `Closed with: ${result}`;
      this.lista();
    }, (reason) => {
      this.closeResult = `Dismissed ${this.getDismissReason(reason)}`;
      this.lista();
    });
  }

  onEdit(employee: any){
    const modalref = this.modalService.open(UtilizadorFormComponent, {
      ariaLabelledBy: 'modal-basic-title',
      size: 'lg'
    });
    modalref.componentInstance.dados = employee;
    modalref.componentInstance.isReadOnly = true;
    modalref.result.then((result) => {
      this.closeResult = `Closed with: ${result}`;
      this.lista();
    }, (reason) => {
      this.closeResult = `Dismissed ${this.getDismissReason(reason)}`;
      this.lista();
    });
  }

  onDelete(user: any) {
    this.showMessageWithConfirm('Confirmação', `Deseja realmente eliminar o utilizador ${user.userName}?`, 'question')
      .then((result) => {
        if (result.isConfirmed) {
          this.carregando = true;
          // Implementar delete
          // this.service.delete(user.id).subscribe({...});
          console.log('Eliminar utilizador:', user);
        }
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
    this.destroySubject.next();
    this.destroySubject.complete();
  }
}
