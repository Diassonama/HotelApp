import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { ApiService } from './api/api.service';
import {
  TenantThemeSettings,
  ThemeConfig,
  ThemeType,
  CustomSettings,
  ThemeOption,
  UserThemePreference
} from '../models/tenant-theme.interface';

@Injectable({
  providedIn: 'root'
})
export class TenantThemeService {
  private readonly userThemeStorageKey = 'user_theme_preference';
  private readonly userLayoutColorsStorageKey = 'user_layout_colors_preference';
  private currentThemeSubject = new BehaviorSubject<ThemeConfig>(this.getDefaultTheme());
  public currentTheme$ = this.currentThemeSubject.asObservable();

  private tenantIdSubject = new BehaviorSubject<string>('');
  public tenantId$ = this.tenantIdSubject.asObservable();

  private originalTheme: ThemeConfig;

  constructor(private api: ApiService) {
    this.originalTheme = this.getDefaultTheme();
    this.initializeTheme();
  }

  private darkenHexColor(hexColor: string, amount: number): string {
    const hex = (hexColor || '').replace('#', '').trim();
    if (hex.length !== 6) {
      return hexColor;
    }

    const clamp = (value: number) => Math.max(0, Math.min(255, value));
    const r = clamp(parseInt(hex.substring(0, 2), 16) - amount);
    const g = clamp(parseInt(hex.substring(2, 4), 16) - amount);
    const b = clamp(parseInt(hex.substring(4, 6), 16) - amount);
    return `#${[r, g, b].map((channel) => channel.toString(16).padStart(2, '0')).join('')}`;
  }

  /**
   * Tema padrão do sistema
   */
  private getDefaultTheme(): ThemeConfig {
    return {
      name: ThemeType.DEFAULT,
      displayName: 'Padrão',
      primaryColor: '#3b82f6',
      secondaryColor: '#161b22',
      accentColor: '#06b6d4',
      backgroundColor: '#f9fafb',
      surfaceColor: '#ffffff',
      textColor: '#1f2937',
      font: 'Inter, Roboto, sans-serif',
      palette: ['#3b82f6', '#161b22', '#06b6d4', '#f9fafb']
    };
  }

  /**
   * Temas predefinidos disponíveis
   */
  private getPredefinedThemes(): { [key: string]: ThemeConfig } {
    return {
      [ThemeType.LIGHT]: {
        name: ThemeType.LIGHT,
        displayName: 'Claro',
        primaryColor: '#2563eb',
        secondaryColor: '#1e293b',
        accentColor: '#06b6d4',
        backgroundColor: '#f8fafc',
        surfaceColor: '#ffffff',
        textColor: '#0f172a',
        font: 'Inter, Roboto, sans-serif',
        palette: ['#2563eb', '#1e293b', '#06b6d4', '#f8fafc']
      },
      [ThemeType.DEFAULT]: {
        name: ThemeType.DEFAULT,
        displayName: 'Padrão',
        primaryColor: '#3b82f6',
        secondaryColor: '#161b22',
        accentColor: '#06b6d4',
        backgroundColor: '#f9fafb',
        surfaceColor: '#ffffff',
        textColor: '#1f2937',
        font: 'Inter, Roboto, sans-serif',
        palette: ['#3b82f6', '#161b22', '#06b6d4', '#f9fafb']
      },
      [ThemeType.DARK]: {
        name: ThemeType.DARK,
        displayName: 'Escuro',
        primaryColor: '#8b5cf6',
        secondaryColor: '#0f172a',
        accentColor: '#22d3ee',
        backgroundColor: '#0b1120',
        surfaceColor: '#111827',
        textColor: '#f8fafc',
        font: 'Inter, Roboto, sans-serif',
        palette: ['#8b5cf6', '#0f172a', '#22d3ee', '#0b1120']
      },
      [ThemeType.GRAY]: {
        name: ThemeType.GRAY,
        displayName: 'Cinza',
        primaryColor: '#4b5563',
        secondaryColor: '#6b7280',
        accentColor: '#9ca3af',
        backgroundColor: '#f3f4f6',
        surfaceColor: '#e5e7eb',
        textColor: '#111827',
        font: 'Inter, Roboto, sans-serif',
        palette: ['#4b5563', '#6b7280', '#9ca3af', '#f3f4f6']
      },
      [ThemeType.BLUE]: {
        name: ThemeType.BLUE,
        displayName: 'Blue Ocean',
        primaryColor: '#1e88e5',
        secondaryColor: '#0d47a1',
        accentColor: '#42a5f5',
        backgroundColor: '#f3f9ff',
        surfaceColor: '#e3f2fd',
        textColor: '#0d47a1',
        font: 'Inter, Roboto, sans-serif',
        palette: ['#1e88e5', '#0d47a1', '#42a5f5', '#f3f9ff']
      },
      [ThemeType.GREEN]: {
        name: ThemeType.GREEN,
        displayName: 'Nature Green',
        primaryColor: '#4caf50',
        secondaryColor: '#2e7d32',
        accentColor: '#81c784',
        backgroundColor: '#f1f8e9',
        surfaceColor: '#e8f5e8',
        textColor: '#1b5e20',
        font: 'Inter, Roboto, sans-serif',
        palette: ['#4caf50', '#2e7d32', '#81c784', '#f1f8e9']
      },
      [ThemeType.PURPLE]: {
        name: ThemeType.PURPLE,
        displayName: 'Roxo',
        primaryColor: '#9c27b0',
        secondaryColor: '#581c87',
        accentColor: '#c084fc',
        backgroundColor: '#faf5ff',
        surfaceColor: '#ffffff',
        textColor: '#3b0764',
        font: 'Inter, Roboto, sans-serif',
        palette: ['#9c27b0', '#581c87', '#c084fc', '#faf5ff']
      },
      [ThemeType.ORANGE]: {
        name: ThemeType.ORANGE,
        displayName: 'Sunset Orange',
        primaryColor: '#ff9800',
        secondaryColor: '#f57c00',
        accentColor: '#ffb74d',
        backgroundColor: '#fff8e1',
        surfaceColor: '#ffecb3',
        textColor: '#e65100',
        font: 'Inter, Roboto, sans-serif',
        palette: ['#ff9800', '#f57c00', '#ffb74d', '#fff8e1']
      },
      [ThemeType.RED]: {
        name: ThemeType.RED,
        displayName: 'Corporate Red',
        primaryColor: '#d32f2f',
        secondaryColor: '#b71c1c',
        accentColor: '#ef5350',
        backgroundColor: '#ffebee',
        surfaceColor: '#ffcdd2',
        textColor: '#b71c1c',
        font: 'Inter, Roboto, sans-serif',
        palette: ['#d32f2f', '#b71c1c', '#ef5350', '#ffebee']
      },
      [ThemeType.SLATE]: {
        name: ThemeType.SLATE,
        displayName: 'Slate Pro',
        primaryColor: '#0f172a',
        secondaryColor: '#334155',
        accentColor: '#06b6d4',
        backgroundColor: '#f8fafc',
        surfaceColor: '#e2e8f0',
        textColor: '#0f172a',
        font: 'Inter, Roboto, sans-serif',
        palette: ['#0f172a', '#334155', '#06b6d4', '#f8fafc']
      }
    };
  }

  /**
   * Inicializa o tema do tenant atual
   */
  private async initializeTheme(): Promise<void> {
    try {
      const tenantId = this.getCurrentTenantId();
      if (tenantId) {
        await this.loadTenantTheme(tenantId);
      }
    } catch (error) {
      console.warn('Erro ao carregar tema do tenant, usando tema padrão:', error);
      this.applyTheme(this.getDefaultTheme());
    }
  }

  /**
   * Obtém o ID do tenant atual (pode vir do localStorage, JWT, etc.)
   */
  private getCurrentTenantId(): string {
    // TODO: Implementar lógica para obter o tenant ID
    // Pode vir do localStorage, token JWT, subdomain, etc.
    return localStorage.getItem('currentTenantId') || '';
  }

  /**
   * Define o tenant atual
   */
  setCurrentTenant(tenantId: string): void {
    localStorage.setItem('currentTenantId', tenantId);
    this.tenantIdSubject.next(tenantId);
    this.loadTenantTheme(tenantId);
  }

  /**
   * Carrega o tema específico do tenant
   */
  async loadTenantTheme(tenantId: string): Promise<void> {
    try {
      const themeSettings = await this.getTenantThemeSettings(tenantId).toPromise();
      if (themeSettings && themeSettings.isActive) {
        const themeConfig = this.convertToThemeConfig(themeSettings);
        this.applyTheme(themeConfig);
      } else {
        this.applyTheme(this.getDefaultTheme());
      }
    } catch (error) {
      console.error('Erro ao carregar tema do tenant:', error);
      this.applyTheme(this.getDefaultTheme());
    }
  }

  /**
   * Converte TenantThemeSettings para ThemeConfig
   */
  private convertToThemeConfig(settings: TenantThemeSettings): ThemeConfig {
    const predefinedThemes = this.getPredefinedThemes();
    const baseTheme = predefinedThemes[settings.theme] || this.getDefaultTheme();

    return {
      ...baseTheme,
      name: settings.theme,
      primaryColor: settings.primaryColor || baseTheme.primaryColor,
      secondaryColor: settings.secondaryColor || baseTheme.secondaryColor,
      font: settings.font || baseTheme.font,
      logoPath: settings.logoPath
    };
  }

  /**
   * Aplica o tema ao sistema
   */
  private applyTheme(theme: ThemeConfig): void {
    this.currentThemeSubject.next(theme);
    this.updateCSSVariables(theme);
    this.updateAngularMaterialTheme(theme);
  }

  /**
   * Atualiza as variáveis CSS globais
   */
  private updateCSSVariables(theme: ThemeConfig): void {
    const root = document.documentElement;

    const primaryHoverColor = this.darkenHexColor(theme.primaryColor, 22);

    root.style.setProperty('--color-primary', theme.primaryColor);
    root.style.setProperty('--color-primary-hover', primaryHoverColor);
    root.style.setProperty('--color-background', theme.backgroundColor);
    root.style.setProperty('--color-surface', theme.surfaceColor);
    root.style.setProperty('--color-text-main', theme.textColor);
    root.style.setProperty('--color-text-muted', this.isLightHexColor(theme.backgroundColor) ? '#6b7280' : '#cbd5e1');
    root.style.setProperty('--color-border', this.isLightHexColor(theme.backgroundColor) ? '#e5e7eb' : '#334155');

    root.style.setProperty('--primary-color', theme.primaryColor);
    root.style.setProperty('--secondary-color', theme.secondaryColor);
    root.style.setProperty('--accent-color', theme.accentColor);
    root.style.setProperty('--background-color', theme.backgroundColor);
    root.style.setProperty('--surface-color', theme.surfaceColor);
    root.style.setProperty('--text-color', theme.textColor);
    root.style.setProperty('--font-family', theme.font);

    // Tokens específicos da navbar/sidebar para facilitar customização via tabela.
    root.style.setProperty('--toolbar-bg-start', '#ffffff');
    root.style.setProperty('--toolbar-bg-mid', '#f8fafc');
    root.style.setProperty('--toolbar-bg-end', '#eef2f7');
    root.style.setProperty('--sidebar-bg-start', theme.secondaryColor);
    root.style.setProperty('--sidebar-bg-end', theme.secondaryColor);
    root.style.setProperty('--sidebar-accent', theme.accentColor);
    this.applyToolbarForegroundForColor('#ffffff');

    // Adicionar classe do tema ao body
    document.body.className = document.body.className.replace(/theme-[\w-]+/g, '');
    document.body.classList.add(`theme-${theme.name}`);
  }

  private getInitialLayoutColors(): { toolbarColor: string; sidebarColor: string } {
    return {
      toolbarColor: '#ffffff',
      sidebarColor: '#161b22'
    };
  }

  private isLightHexColor(hexColor: string): boolean {
    const hex = (hexColor || '').replace('#', '').trim();
    if (hex.length !== 6) {
      return true;
    }

    const r = parseInt(hex.substring(0, 2), 16);
    const g = parseInt(hex.substring(2, 4), 16);
    const b = parseInt(hex.substring(4, 6), 16);
    const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
    return luminance > 0.6;
  }

  private applyToolbarForegroundForColor(toolbarColor: string): void {
    const root = document.documentElement;
    const lightToolbar = this.isLightHexColor(toolbarColor);

    if (lightToolbar) {
      root.style.setProperty('--toolbar-foreground', '#111827');
      root.style.setProperty('--toolbar-foreground-soft', '#4b5563');
      root.style.setProperty('--toolbar-control-bg', 'rgba(15, 23, 42, 0.06)');
      root.style.setProperty('--toolbar-control-border', 'rgba(15, 23, 42, 0.14)');
      root.style.setProperty('--toolbar-control-hover', 'rgba(15, 23, 42, 0.12)');
    } else {
      root.style.setProperty('--toolbar-foreground', '#ffffff');
      root.style.setProperty('--toolbar-foreground-soft', 'rgba(255, 255, 255, 0.86)');
      root.style.setProperty('--toolbar-control-bg', 'rgba(255, 255, 255, 0.10)');
      root.style.setProperty('--toolbar-control-border', 'rgba(255, 255, 255, 0.24)');
      root.style.setProperty('--toolbar-control-hover', 'rgba(255, 255, 255, 0.18)');
    }
  }

  applyCustomLayoutColors(toolbarColor: string, sidebarColor: string, persistLocal = true): void {
    const root = document.documentElement;
    root.style.setProperty('--toolbar-bg-start', toolbarColor);
    root.style.setProperty('--toolbar-bg-mid', toolbarColor);
    root.style.setProperty('--toolbar-bg-end', toolbarColor);
    root.style.setProperty('--sidebar-bg-start', sidebarColor);
    root.style.setProperty('--sidebar-bg-end', sidebarColor);
    this.applyToolbarForegroundForColor(toolbarColor);

    if (persistLocal) {
      this.saveLayoutColorsPreferenceLocal({ toolbarColor, sidebarColor });
    }
  }

  resetLayoutColorsToDefaultBlack(persistLocal = true): void {
    const initial = this.getInitialLayoutColors();
    this.applyCustomLayoutColors(initial.toolbarColor, initial.sidebarColor, persistLocal);
  }

  getLayoutColorsPreferenceLocal(): { toolbarColor: string; sidebarColor: string } {
    const raw = localStorage.getItem(this.userLayoutColorsStorageKey);
    const initial = this.getInitialLayoutColors();

    if (!raw) {
      return initial;
    }

    try {
      const parsed = JSON.parse(raw) as { toolbarColor?: string; sidebarColor?: string };
      return {
        toolbarColor: parsed.toolbarColor || initial.toolbarColor,
        sidebarColor: parsed.sidebarColor || initial.sidebarColor
      };
    } catch (error) {
      console.warn('Preferencia de cores do layout invalida. Resetando valor.', error);
      localStorage.removeItem(this.userLayoutColorsStorageKey);
      return initial;
    }
  }

  saveLayoutColorsPreferenceLocal(preference: { toolbarColor: string; sidebarColor: string }): void {
    localStorage.setItem(this.userLayoutColorsStorageKey, JSON.stringify(preference));
  }

  restoreLayoutColorsFromLocalPreference(): void {
    const colors = this.getLayoutColorsPreferenceLocal();
    this.applyCustomLayoutColors(colors.toolbarColor, colors.sidebarColor, false);
  }

  /**
   * Atualiza o tema do Angular Material dinamicamente
   */
  private updateAngularMaterialTheme(theme: ThemeConfig): void {
    // Remove temas anteriores
    const existingThemeLinks = document.querySelectorAll('link[data-theme]');
    existingThemeLinks.forEach(link => link.remove());

    // Tema material é controlado por CSS variables para evitar dependência de arquivos externos.
  }

  /**
   * Obtém as configurações de tema do tenant via API
   */
  getTenantThemeSettings(tenantId: string): Observable<TenantThemeSettings> {
    return this.api.get<any>(`/tenant/${tenantId}/theme`).pipe(
      map((response: any) => {
        // Se a API retornar um array, pega o primeiro item
        if (Array.isArray(response) && response.length > 0) {
          return response[0] as TenantThemeSettings;
        }
        // Se retornar um objeto diretamente
        return response as TenantThemeSettings;
      })
    );
  }

  /**
   * Salva as configurações de tema do tenant
   */
  saveTenantThemeSettings(settings: TenantThemeSettings): Observable<TenantThemeSettings> {
    return this.api.post<TenantThemeSettings>(`/tenant/${settings.tenantId}/theme`, settings);
  }

  /**
   * Atualiza as configurações de tema do tenant
   */
  updateTenantThemeSettings(settings: TenantThemeSettings): Observable<TenantThemeSettings> {
    return this.api.actualizar<TenantThemeSettings>(`/tenant/${settings.tenantId}/theme`, settings);
  }

  /**
   * Obtém todos os temas predefinidos disponíveis
   */
  getAvailableThemes(): ThemeConfig[] {
    return Object.values(this.getPredefinedThemes());
  }

  getThemeOptions(): ThemeOption[] {
    const allowedThemeOrder: ThemeType[] = [
      ThemeType.DEFAULT,
      ThemeType.LIGHT,
      ThemeType.DARK,
      ThemeType.PURPLE
    ];

    const predefinedThemes = this.getPredefinedThemes();

    return allowedThemeOrder
      .map((themeType) => predefinedThemes[themeType])
      .filter((theme): theme is ThemeConfig => !!theme)
      .map((theme) => ({
      type: theme.name as ThemeType,
      label: theme.displayName || theme.name,
      description: `Primaria ${theme.primaryColor} / Secundaria ${theme.secondaryColor}`,
      palette: theme.palette || [theme.primaryColor, theme.secondaryColor, theme.accentColor]
      }));
  }

  applyThemeByType(themeType: ThemeType, persistLocal = false, userId?: string): void {
    const predefinedThemes = this.getPredefinedThemes();
    const selectedTheme = predefinedThemes[themeType] || this.getDefaultTheme();
    this.applyTheme(selectedTheme);

    if (persistLocal) {
      const localPreference = this.buildUserThemePreference(userId || 'default-user', themeType);
      this.saveUserThemePreferenceLocal(localPreference);
    }
  }

  /**
   * Obtém o tema atual
   */
  getCurrentTheme(): ThemeConfig {
    return this.currentThemeSubject.value;
  }

  buildUserThemePreference(userId: string, themeType?: ThemeType): UserThemePreference {
    const chosenThemeType = themeType || (this.currentThemeSubject.value.name as ThemeType);
    const predefinedThemes = this.getPredefinedThemes();
    const selectedTheme = predefinedThemes[chosenThemeType] || this.currentThemeSubject.value;

    return {
      userId,
      tenantId: this.getCurrentTenantId() || undefined,
      theme: chosenThemeType,
      primaryColor: selectedTheme.primaryColor,
      secondaryColor: selectedTheme.secondaryColor,
      accentColor: selectedTheme.accentColor,
      backgroundColor: selectedTheme.backgroundColor,
      surfaceColor: selectedTheme.surfaceColor,
      textColor: selectedTheme.textColor,
      font: selectedTheme.font,
      updatedAt: new Date().toISOString(),
      isActive: true
    };
  }

  saveUserThemePreferenceLocal(preference: UserThemePreference): void {
    localStorage.setItem(this.userThemeStorageKey, JSON.stringify(preference));
  }

  getUserThemePreferenceLocal(): UserThemePreference | null {
    const raw = localStorage.getItem(this.userThemeStorageKey);
    if (!raw) {
      return null;
    }

    try {
      return JSON.parse(raw) as UserThemePreference;
    } catch (error) {
      console.warn('Preferencia de tema local invalida. Resetando valor.', error);
      localStorage.removeItem(this.userThemeStorageKey);
      return null;
    }
  }

  restoreThemeFromLocalPreference(): void {
    const localPreference = this.getUserThemePreferenceLocal();
    if (!localPreference) {
      return;
    }

    this.applyThemeByType(localPreference.theme, false);
    this.restoreLayoutColorsFromLocalPreference();
  }

  /**
   * Aplica um tema temporariamente (para preview)
   */
  previewTheme(themeType: ThemeType, customColors?: Partial<ThemeConfig>): void {
    // Salvar tema atual se ainda não foi salvo
    if (!this.originalTheme || this.originalTheme === this.getDefaultTheme()) {
      this.originalTheme = { ...this.currentThemeSubject.value };
    }

    const predefinedThemes = this.getPredefinedThemes();
    const baseTheme = predefinedThemes[themeType] || this.getDefaultTheme();

    const previewTheme: ThemeConfig = {
      ...baseTheme,
      ...customColors
    };

    this.applyTheme(previewTheme);
  }

  /**
   * Restaura o tema original do tenant
   */
  restoreOriginalTheme(): void {
    if (this.originalTheme) {
      this.applyTheme(this.originalTheme);
    } else {
      const tenantId = this.getCurrentTenantId();
      if (tenantId) {
        this.loadTenantTheme(tenantId);
      } else {
        this.applyTheme(this.getDefaultTheme());
      }
    }
  }

  /**
   * Converte CustomSettings do backend para TenantThemeSettings
   */
  convertCustomSettingsToTheme(customSettings: CustomSettings, tenantId: string): TenantThemeSettings {
    return {
      tenantId,
      theme: customSettings.theme as ThemeType || ThemeType.DEFAULT,
      primaryColor: customSettings.colour || '#007bff',
      secondaryColor: '', // Pode ser derivado ou configurado separadamente
      font: customSettings.font || 'Roboto, sans-serif',
      isActive: true
    };
  }

  /**
   * Converte TenantThemeSettings para CustomSettings do backend
   */
  convertThemeToCustomSettings(settings: TenantThemeSettings): CustomSettings {
    return {
      theme: settings.theme,
      colour: settings.primaryColor,
      font: settings.font
    };
  }
}
