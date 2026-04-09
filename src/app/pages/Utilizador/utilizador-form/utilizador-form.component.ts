import { Component, OnInit, Input, Injector, HostListener } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { BasePage } from '@shared/base-page';
import { UsersService, PerfilService } from '@service/index';

@Component({
  selector: 'app-utilizador-form',
  templateUrl: './utilizador-form.component.html',
  styleUrls: ['./utilizador-form.component.scss']
})
export class UtilizadorFormComponent extends BasePage implements OnInit {
  [x: string]: any;
  @Input() dados: any;
  @Input() isReadOnly = false;

  UtilizadorForm: FormGroup;
  perfil: any[] = [];
  hidePassword = true;
  isSubmitting = false;
  currentStep = 1;
  showFormErrors = false;

  // ✅ NOVAS PROPRIEDADES PARA SCROLL
  showScrollToTop = false;

  constructor(
    injector: Injector,
    public activeModal: NgbActiveModal,
    private formBuilder: FormBuilder,
    private service: UsersService,
    private profileService: PerfilService
  ) {
    super(injector);
    this.initializeForm();
  }

  ngOnInit(): void {
    this.loadProfiles();
    if (this.dados) {
      this.populateForm();
    }
  }

  private initializeForm(): void {
    this.UtilizadorForm = this.formBuilder.group({
      id: [null],
      primeiroNome: ['', [Validators.required, Validators.minLength(2)]],
      ultimoNome: ['', [Validators.required, Validators.minLength(2)]],
      email: ['', [Validators.required, Validators.email]],
      senha: ['', this.isReadOnly ? [] : [Validators.required, Validators.minLength(8)]],
      perfil: ['', Validators.required]
     // ContaDesativada: [true] // true = ativa, false = inativa
    });
  }

  private loadProfiles(): void {
    // Carregar perfis do backend ou usar dados fixos
  this.profileService.loadAll({}).subscribe((data: any) => {
      this.perfil = data.data || [];
      console.log('Perfis carregados:',data.data[0].name);

    }, error => {
      console.error('Erro ao carregar perfis:', error);

      this.showMessage('Erro', 'Não foi possível carregar os perfis. Tente novamente.', 'error');
    });
  }

  private populateForm(): void {
    console.log('Dados recebidos:', this.dados);
    if (this.dados) {
      this.UtilizadorForm.patchValue({
        primeiroNome: this.dados.firstName || '',
        ultimoNome: this.dados.lastName || '',
        email: this.dados.email || '',
        senha: '', // Não pré-preencher senha por segurança
        perfil: this.dados.userRoles?.[0]?.name || '',
        id: this.dados.id || null
      //  ContaDesativada: this.dados.isActive !== false
      });

      // No modo edição, senha não é obrigatória (opcional para alteração)
      const senhaControl = this.UtilizadorForm.get('senha');
      if (senhaControl) {
        senhaControl.clearValidators();
        senhaControl.setValidators([Validators.minLength(8)]); // Manter validação de tamanho mínimo se preenchida
        senhaControl.updateValueAndValidity();
      }
    }
  }

  // Métodos de validação
  hasFieldError(fieldName: string): boolean {
    const field = this.UtilizadorForm.get(fieldName);
    return !!(field && field.invalid && (field.dirty || field.touched));
  }

  getFieldError(fieldName: string): string {
    const field = this.UtilizadorForm.get(fieldName);
    if (!field?.errors) return '';

    if (field.errors['required']) {
      const fieldNames: { [key: string]: string } = {
        primeiroNome: 'Primeiro nome',
        ultimoNome: 'Último nome',
        email: 'Email',
        senha: 'Senha',
        perfil: 'Perfil'
      };
      return `${fieldNames[fieldName] || fieldName} é obrigatório`;
    }

    if (field.errors['email']) {
      return 'Email deve ter um formato válido';
    }

    if (field.errors['minlength']) {
      const requiredLength = field.errors['minlength'].requiredLength;
      if (fieldName === 'senha') {
        return `Senha deve ter pelo menos ${requiredLength} caracteres`;
      }
      return `Campo deve ter pelo menos ${requiredLength} caracteres`;
    }

    return 'Campo inválido';
  }

  // Métodos de UI
  getFullName(): string {
    const firstName = this.UtilizadorForm.get('primeiroNome')?.value || '';
    const lastName = this.UtilizadorForm.get('ultimoNome')?.value || '';
    return `${firstName} ${lastName}`.trim();
  }

  isPersonalDataValid(): boolean {
    const firstName = this.UtilizadorForm.get('primeiroNome');
    const lastName = this.UtilizadorForm.get('ultimoNome');
    return !!(firstName?.valid && lastName?.valid);
  }

  isCredentialsValid(): boolean {
    const email = this.UtilizadorForm.get('email');
    const senha = this.UtilizadorForm.get('senha');
    return !!(email?.valid && (this.isReadOnly || senha?.valid));
  }

  isPermissionsValid(): boolean {
    const perfil = this.UtilizadorForm.get('perfil');
    return !!(perfil?.valid);
  }

  // Força da senha
  getPasswordStrengthClass(): string {
    const password = this.UtilizadorForm.get('senha')?.value || '';
    const strength = this.calculatePasswordStrength(password);

    if (strength < 30) return 'weak';
    if (strength < 60) return 'medium';
    return 'strong';
  }

  getPasswordStrengthText(): string {
    const password = this.UtilizadorForm.get('senha')?.value || '';
    const strength = this.calculatePasswordStrength(password);

    if (strength < 30) return 'Fraca';
    if (strength < 60) return 'Média';
    return 'Forte';
  }

  private calculatePasswordStrength(password: string): number {
    let score = 0;

    if (password.length >= 8) score += 25;
    if (password.length >= 12) score += 25;
    if (/[a-z]/.test(password)) score += 10;
    if (/[A-Z]/.test(password)) score += 10;
    if (/[0-9]/.test(password)) score += 15;
    if (/[^A-Za-z0-9]/.test(password)) score += 15;

    return score;
  }

  // Perfis
  getProfileIcon(profileName: string): string {
    switch (profileName?.toLowerCase()) {
      case 'superAdmin': return 'settings';
      case 'administrador': return 'settings';
      case 'hotel': return 'hotel';
      case 'rececionista': return 'hotel';
      case 'lavandaria': return 'hotel';
      case 'utilizador': return 'person';
      case 'convidado': return 'person_outline';
      default: return 'person';
    }
  }

  getProfileDescription(profileName: string): string {
    switch (profileName?.toLowerCase()) {
       case 'superadmin': return ' - Acesso completo ao sistema';
      case 'administrador': return ' - Acesso completo ao sistema';
      case 'rececionista': return ' - Gestão de reservas e hóspedes';
       case 'hotel': return ' - Gestão de reservas e hóspedes';
        case 'lavandaria': return ' - Gestão de roupas';
      case 'finanças': return ' - Acesso limitado às funcionalidades';
      case 'convidado': return ' - Apenas visualização';
      default: return ' - Perfil padrão';
    }
  }

  getSelectedProfile(): any {
    const selectedId = this.UtilizadorForm.get('perfil')?.value;
    return this.perfil.find(p => p.id === selectedId);
  }

  getProfilePermissions(): any[] {
    const profile = this.getSelectedProfile();
    if (!profile) return [];

    const permissions: { [key: string]: any[] } = {
      'Administrador': [
        { description: 'Gestão completa de utilizadores', allowed: true },
        { description: 'Configuração do sistema', allowed: true },
        { description: 'Relatórios e estatísticas', allowed: true },
        { description: 'Backup e restauro', allowed: true }
      ],
      'Rececionista': [
        { description: 'Gestão de reservas', allowed: true },
        { description: 'Check-in e Check-out', allowed: true },
        { description: 'Gestão de hóspedes', allowed: true },
        { description: 'Configuração do sistema', allowed: false }
      ],
      'Utilizador': [
        { description: 'Consulta de reservas', allowed: true },
        { description: 'Gestão do próprio perfil', allowed: true },
        { description: 'Gestão de outros utilizadores', allowed: false },
        { description: 'Configuração do sistema', allowed: false }
      ],
      'Convidado': [
        { description: 'Apenas visualização', allowed: true },
        { description: 'Criação de registos', allowed: false },
        { description: 'Edição de dados', allowed: false },
        { description: 'Eliminar registos', allowed: false }
      ]
    };

    return permissions[profile.name] || [];
  }

  // Validação geral do formulário
  getFormErrors(): string[] {
    const errors: string[] = [];

    Object.keys(this.UtilizadorForm.controls).forEach(key => {
      const control = this.UtilizadorForm.get(key);
      if (control && control.invalid && (control.dirty || control.touched)) {
        errors.push(this.getFieldError(key));
      }
    });

    return errors;
  }

  // Métodos de submissão
  onSubmit(): void {
    if (this.UtilizadorForm.valid) {
      this.isSubmitting = true;

      const formData = this.prepareFormData();

      this.service.create(formData).subscribe({
        next: (response: any) => {
          this.showMessage('Sucesso', 'Utilizador criado com sucesso!', 'success')
            .then(() => {
              this.activeModal.close('Success');
            });
        },
        error: (error: any) => {
          console.error('Erro ao criar utilizador:', error);
          this.showMessage('Erro', 'Erro ao criar utilizador. Tente novamente.', 'error');
        },
        complete: () => {
          this.isSubmitting = false;
        }
      });
    } else {
      this.markFormGroupTouched();
      this.showFormErrors = true;
    }
  }

  onUpdate(): void {
    if (this.UtilizadorForm.valid) {
      this.isSubmitting = true;
      console.log('Dados para atualização:', this.dados);

      const formData = this.prepareUpdateFormData();
      console.log('Dados preparados para envio:', formData);

      this.service.actualizar(formData).subscribe({
        next: (response: any) => {
          this.showMessage('Sucesso', 'Utilizador atualizado com sucesso!', 'success')
            .then(() => {
              this.activeModal.close('Updated');
            });
        },
        error: (error: any) => {
          console.error('Erro ao atualizar utilizador:', error);
          this.showMessage('Erro', 'Erro ao atualizar utilizador. Tente novamente.', 'error');
        },
        complete: () => {
          this.isSubmitting = false;
        }
      });
    } else {
      this.markFormGroupTouched();
      this.showFormErrors = true;
    }
  }

  private prepareFormData(): any {
    const formValue = this.UtilizadorForm.value;

    return {
      primeiroNome: formValue.primeiroNome,
      ultimoNome: formValue.ultimoNome,
      email: formValue.email,
      senha: formValue.senha || undefined, // Não enviar se vazio
      perfil: formValue.perfil,
      id: this.dados?.id ? this.dados.id : undefined
    };
  }

  private prepareUpdateFormData(): any {
    const formValue = this.UtilizadorForm.value;

    const updateData: any = {
      id: this.dados?.id || formValue.id,
      primeiroNome: formValue.primeiroNome,
      ultimoNome: formValue.ultimoNome,
      email: formValue.email,
      perfil: formValue.perfil // Sempre incluir o perfil na atualização
    };

    // Incluir senha apenas se foi preenchida
    if (formValue.senha && formValue.senha.trim() !== '') {
      updateData.senha = formValue.senha;
    }

    return updateData;
  }

  private markFormGroupTouched(): void {
    Object.keys(this.UtilizadorForm.controls).forEach(key => {
      const control = this.UtilizadorForm.get(key);
      control?.markAsTouched();
    });
  }

  // ✅ LISTENER PARA SCROLL
  @HostListener('window:scroll', ['$event'])
  onScroll(event: any): void {
    const scrollPosition = event.target.scrollTop || document.documentElement.scrollTop;
    this.showScrollToTop = scrollPosition > 300;
  }

  // ✅ MÉTODO PARA SCROLL SUAVE PARA SEÇÕES
  scrollToSection(sectionId: string): void {
    const element = document.getElementById(sectionId);
    if (element) {
      element.scrollIntoView({
        behavior: 'smooth',
        block: 'start',
        inline: 'nearest'
      });

      // Atualizar step atual baseado na seção
      switch (sectionId) {
        case 'personal-data':
          this.currentStep = 1;
          break;
        case 'credentials':
          this.currentStep = 2;
          break;
        case 'permissions':
          this.currentStep = 3;
          break;
      }
    }
  }

  // ✅ MÉTODO PARA VOLTAR AO TOPO
  scrollToTop(): void {
    const scrollableElement = document.querySelector('.modal-body-scrollable');
    if (scrollableElement) {
      scrollableElement.scrollTo({
        top: 0,
        behavior: 'smooth'
      });
    }
  }

  // ✅ MÉTODO PARA DETECTAR SCROLL NA ÁREA DE CONTEÚDO
  onScrollContent(event: any): void {
    const scrollTop = event.target.scrollTop;
    this.showScrollToTop = scrollTop > 300;

    // Auto-update do step baseado na posição do scroll
    this.updateCurrentStepByScroll(scrollTop);
  }

  // ✅ ATUALIZAR STEP BASEADO NO SCROLL
  private updateCurrentStepByScroll(scrollTop: number): void {
    const personalData = document.getElementById('personal-data');
    const credentials = document.getElementById('credentials');
    const permissions = document.getElementById('permissions');

    if (permissions && scrollTop >= permissions.offsetTop - 100) {
      this.currentStep = 3;
    } else if (credentials && scrollTop >= credentials.offsetTop - 100) {
      this.currentStep = 2;
    } else if (personalData) {
      this.currentStep = 1;
    }
  }
}
