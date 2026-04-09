// Interface para configurações de tema customizado por tenant
export interface CustomSettings {
  theme: string;
  colour: string;
  font: string;
}

export interface TenantMetadata {
  region: string;
  maxUsers: number;
  isActive: boolean;
  prazo?: number;
  keySerial?: string;
  customSettings: { [key: string]: string };
}

export interface Tenant {
  id: string;
  name: string;
  databaseServerName: string;
  userID: string;
  password: string;
  databaseName: string;
  connectionString: string;
  metadata: TenantMetadata;
}

// Interface para o tema aplicado no frontend
export interface ThemeConfig {
  name: string;
  displayName?: string;
  primaryColor: string;
  secondaryColor: string;
  accentColor: string;
  backgroundColor: string;
  surfaceColor: string;
  textColor: string;
  font: string;
  palette?: string[];
  logoPath?: string;
}

// Enum para temas predefinidos
export enum ThemeType {
  LIGHT = 'light',
  DEFAULT = 'default',
  DARK = 'dark',
  GRAY = 'gray',
  BLUE = 'blue',
  GREEN = 'green',
  PURPLE = 'purple',
  ORANGE = 'orange',
  RED = 'red',
  SLATE = 'slate'
}

export interface ThemeOption {
  type: ThemeType;
  label: string;
  description: string;
  palette: string[];
}

// Interface para configuração de tema do tenant
export interface TenantThemeSettings {
  tenantId: string;
  theme: ThemeType;
  primaryColor: string;
  secondaryColor: string;
  font: string;
  logoPath?: string;
  customCss?: string;
  isActive: boolean;
}

// Payload preparado para futura tabela de preferências por utilizador.
export interface UserThemePreference {
  userId: string;
  tenantId?: string;
  theme: ThemeType;
  primaryColor: string;
  secondaryColor: string;
  accentColor: string;
  backgroundColor: string;
  surfaceColor: string;
  textColor: string;
  font: string;
  updatedAt: string;
  isActive: boolean;
}
