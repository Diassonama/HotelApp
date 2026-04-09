import { Component, OnInit, OnDestroy } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';
import { TenantThemeService } from '../../core/services/tenant-theme.service';
import {
  TenantThemeSettings,
  ThemeConfig,
  ThemeType
} from '../../core/models/tenant-theme.interface';

@Component({
  selector: 'app-tenant-theme-config',
  templateUrl: './tenant-theme-config.component.html',
  styleUrls: ['./tenant-theme-config.component.scss']
})
export class TenantThemeConfigComponent implements OnInit, OnDestroy {
  private destroy$ = new Subject<void>();

  themeForm: FormGroup;
  availableThemes: ThemeConfig[] = [];
  currentTheme: ThemeConfig;
  isLoading = false;
  isPreviewMode = false;

  themeTypes = Object.values(ThemeType);

  constructor(
    private fb: FormBuilder,
    private tenantThemeService: TenantThemeService
  ) {
    this.initForm();
  }

  ngOnInit(): void {
    this.loadAvailableThemes();
    this.loadCurrentTheme();
    this.setupFormSubscriptions();
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();

    // Restaurar tema original se estiver em preview
    if (this.isPreviewMode) {
      this.tenantThemeService.restoreOriginalTheme();
    }
  }

  private initForm(): void {
    this.themeForm = this.fb.group({
      theme: [ThemeType.DEFAULT, Validators.required],
      primaryColor: ['#007bff', [Validators.required, Validators.pattern(/^#([A-Fa-f0-9]{6}|[A-Fa-f0-9]{3})$/)]],
      secondaryColor: ['#6c757d', [Validators.required, Validators.pattern(/^#([A-Fa-f0-9]{6}|[A-Fa-f0-9]{3})$/)]],
      font: ['Roboto, sans-serif', Validators.required],
      logoPath: [''],
      customCss: ['']
    });
  }

  private setupFormSubscriptions(): void {
    // Auto-preview quando mudar o tema base
    this.themeForm.get('theme')?.valueChanges
      .pipe(takeUntil(this.destroy$))
      .subscribe((themeType: ThemeType) => {
        this.updateFormWithTheme(themeType);
        if (this.isPreviewMode) {
          this.previewTheme();
        }
      });

    // Auto-preview quando mudar cores personalizadas
    this.themeForm.get('primaryColor')?.valueChanges
      .pipe(takeUntil(this.destroy$))
      .subscribe(() => {
        if (this.isPreviewMode) {
          this.previewTheme();
        }
      });

    this.themeForm.get('secondaryColor')?.valueChanges
      .pipe(takeUntil(this.destroy$))
      .subscribe(() => {
        if (this.isPreviewMode) {
          this.previewTheme();
        }
      });
  }

  private loadAvailableThemes(): void {
    this.availableThemes = this.tenantThemeService.getAvailableThemes();
  }

  private loadCurrentTheme(): void {
    this.tenantThemeService.currentTheme$
      .pipe(takeUntil(this.destroy$))
      .subscribe(theme => {
        this.currentTheme = theme;
        this.updateFormWithCurrentTheme(theme);
      });
  }

  private updateFormWithCurrentTheme(theme: ThemeConfig): void {
    this.themeForm.patchValue({
      theme: theme.name as ThemeType,
      primaryColor: theme.primaryColor,
      secondaryColor: theme.secondaryColor,
      font: theme.font,
      logoPath: theme.logoPath || ''
    }, { emitEvent: false });
  }

  private updateFormWithTheme(themeType: ThemeType): void {
    const selectedTheme = this.availableThemes.find(t => t.name === themeType);
    if (selectedTheme) {
      this.themeForm.patchValue({
        primaryColor: selectedTheme.primaryColor,
        secondaryColor: selectedTheme.secondaryColor,
        font: selectedTheme.font
      }, { emitEvent: false });
    }
  }

  previewTheme(): void {
    if (!this.themeForm.valid) return;

    this.isPreviewMode = true;
    const formValue = this.themeForm.value;

    this.tenantThemeService.previewTheme(formValue.theme, {
      primaryColor: formValue.primaryColor,
      secondaryColor: formValue.secondaryColor,
      font: formValue.font,
      logoPath: formValue.logoPath
    });
  }

  cancelPreview(): void {
    this.isPreviewMode = false;
    this.tenantThemeService.restoreOriginalTheme();
  }

  async saveTheme(): Promise<void> {
    if (!this.themeForm.valid) {
      this.markFormGroupTouched();
      return;
    }

    this.isLoading = true;
    try {
      const formValue = this.themeForm.value;
      const tenantId = this.getCurrentTenantId();

      const themeSettings: TenantThemeSettings = {
        tenantId,
        theme: formValue.theme,
        primaryColor: formValue.primaryColor,
        secondaryColor: formValue.secondaryColor,
        font: formValue.font,
        logoPath: formValue.logoPath,
        customCss: formValue.customCss,
        isActive: true
      };

      // Salvar no backend
      await this.tenantThemeService.saveTenantThemeSettings(themeSettings).toPromise();

      // Aplicar o tema definitivamente
      this.tenantThemeService.loadTenantTheme(tenantId);
      this.isPreviewMode = false;

      // Mostrar sucesso
      this.showSuccessMessage('Tema salvo com sucesso!');

    } catch (error) {
      console.error('Erro ao salvar tema:', error);
      this.showErrorMessage('Erro ao salvar o tema. Tente novamente.');
    } finally {
      this.isLoading = false;
    }
  }

  resetToDefault(): void {
    this.themeForm.patchValue({
      theme: ThemeType.DEFAULT,
      primaryColor: '#007bff',
      secondaryColor: '#6c757d',
      font: 'Roboto, sans-serif',
      logoPath: '',
      customCss: ''
    });

    if (this.isPreviewMode) {
      this.previewTheme();
    }
  }

  private getCurrentTenantId(): string {
    // TODO: Implementar lógica para obter tenant ID atual
    return localStorage.getItem('currentTenantId') || 'default';
  }

  private markFormGroupTouched(): void {
    Object.keys(this.themeForm.controls).forEach(key => {
      const control = this.themeForm.get(key);
      control?.markAsTouched();
    });
  }

  private showSuccessMessage(message: string): void {
    // TODO: Implementar notificação de sucesso
    console.log('Sucesso:', message);
  }

  private showErrorMessage(message: string): void {
    // TODO: Implementar notificação de erro
    console.error('Erro:', message);
  }

  // Getters para o template
  get isFormValid(): boolean {
    return this.themeForm.valid;
  }

  get hasChanges(): boolean {
    return this.themeForm.dirty;
  }

  isFieldInvalid(fieldName: string): boolean {
    const field = this.themeForm.get(fieldName);
    return !!(field && field.invalid && (field.dirty || field.touched));
  }

  getFieldError(fieldName: string): string {
    const field = this.themeForm.get(fieldName);
    if (!field || !field.errors) return '';

    if (field.errors['required']) return `${fieldName} é obrigatório`;
    if (field.errors['pattern']) return `${fieldName} deve ser uma cor válida (ex: #007bff)`;

    return 'Campo inválido';
  }
}
