# Sistema Multi-Tenant de Temas

## Visão Geral

Este sistema permite que cada tenant tenha seu próprio tema personalizado com cores, fontes e aparência específicas, implementando a funcionalidade "cada tenant tenha os seu tema, cor, no sistema".

## Arquitetura

### Interfaces (tenant-theme.interface.ts)

```typescript
// Tipos de tema disponíveis
enum ThemeType {
  DEFAULT = 'default',
  DARK = 'dark',
  BLUE = 'blue',
  GREEN = 'green',
  CORPORATE = 'corporate'
}

// Configuração completa do tema
interface ThemeConfig {
  name: string;
  primaryColor: string;
  secondaryColor: string;
  accentColor?: string;
  backgroundColor?: string;
  surfaceColor?: string;
  textColor?: string;
  font: string;
  logoPath?: string;
}

// Configurações específicas do tenant
interface TenantThemeSettings {
  tenantId: string;
  theme: ThemeType;
  primaryColor: string;
  secondaryColor: string;
  font: string;
  logoPath?: string;
  customCss?: string;
  isActive: boolean;
}
```

### Serviço de Temas (TenantThemeService)

O serviço principal que gerencia todos os aspectos do sistema de temas:

#### Funcionalidades Principais

1. **Carregamento Automático**: Detecta o tenant e carrega seu tema
2. **Preview em Tempo Real**: Permite visualizar temas antes de salvar
3. **Temas Predefinidos**: 5 temas base disponíveis
4. **Personalização**: Cores e fontes personalizáveis
5. **CSS Dinâmico**: Atualiza variáveis CSS automaticamente
6. **Integração API**: Salva/carrega configurações do backend

#### Métodos Principais

```typescript
// Carregar tema do tenant
loadTenantTheme(tenantId: string): Promise<void>

// Aplicar preview temporário
previewTheme(themeType: ThemeType, customizations?: Partial<ThemeConfig>): void

// Restaurar tema original
restoreOriginalTheme(): void

// Salvar configurações
saveTenantThemeSettings(settings: TenantThemeSettings): Observable<TenantThemeSettings>

// Obter temas disponíveis
getAvailableThemes(): ThemeConfig[]
```

### Componente de Configuração (TenantThemeConfigComponent)

Interface completa para configuração de temas com:

- **Seleção de Tema Base**: Cards visuais dos temas disponíveis
- **Personalização de Cores**: Color pickers para cores primária e secundária
- **Seleção de Fonte**: Dropdown com fontes disponíveis
- **Preview em Tempo Real**: Visualização instantânea das mudanças
- **CSS Personalizado**: Editor para CSS adicional
- **Controles de Ação**: Salvar, preview, cancelar, restaurar

## Como Usar

### 1. Importar nos Módulos

```typescript
// app.module.ts
import { TenantThemeService } from './core/services/tenant-theme.service';

@NgModule({
  providers: [TenantThemeService]
})
```

### 2. Integrar no Sistema de Parâmetros

```typescript
// parametros.component.html
<div class="tab-pane fade" id="theme" role="tabpanel">
  <app-tenant-theme-config></app-tenant-theme-config>
</div>
```

### 3. Usar o Serviço em Componentes

```typescript
import { TenantThemeService } from './core/services/tenant-theme.service';

constructor(private themeService: TenantThemeService) {}

ngOnInit() {
  // Observar mudanças de tema
  this.themeService.currentTheme$.subscribe(theme => {
    console.log('Tema atual:', theme);
  });

  // Definir tenant atual
  this.themeService.setCurrentTenant('tenant-123');
}
```

### 4. CSS Responsivo

O sistema atualiza automaticamente estas variáveis CSS:

```css
:root {
  --primary-color: #007bff;
  --secondary-color: #6c757d;
  --accent-color: #17a2b8;
  --background-color: #ffffff;
  --surface-color: #f8f9fa;
  --text-color: #212529;
  --font-family: 'Roboto, sans-serif';
}
```

Use nas suas classes:

```scss
.custom-component {
  background-color: var(--primary-color);
  color: var(--text-color);
  font-family: var(--font-family);
}
```

## Temas Predefinidos

### 1. Default (Padrão)
- **Primária**: #007bff (azul)
- **Secundária**: #6c757d (cinza)
- **Fonte**: Roboto

### 2. Dark (Escuro)
- **Primária**: #343a40 (cinza escuro)
- **Secundária**: #6c757d (cinza)
- **Fundo**: #212529 (preto)

### 3. Blue (Azul Corporativo)
- **Primária**: #0056b3 (azul escuro)
- **Secundária**: #007bff (azul claro)
- **Superfície**: #e3f2fd (azul claro)

### 4. Green (Verde)
- **Primária**: #28a745 (verde)
- **Secundária**: #20c997 (verde água)
- **Superfície**: #d4edda (verde claro)

### 5. Corporate (Corporativo)
- **Primária**: #6f42c1 (roxo)
- **Secundária**: #e83e8c (rosa)
- **Fonte**: Helvetica Neue

## Integração com Backend

### Endpoints Necessários

```typescript
// Obter configurações do tenant
GET /api/tenant/{tenantId}/theme

// Salvar configurações
POST /api/tenant/{tenantId}/theme
PUT /api/tenant/{tenantId}/theme

// Resposta esperada
{
  "tenantId": "string",
  "theme": "ThemeType",
  "primaryColor": "#007bff",
  "secondaryColor": "#6c757d",
  "font": "Roboto, sans-serif",
  "logoPath": "https://...",
  "customCss": "/* css */",
  "isActive": true
}
```

### Mapeamento com Classes C#

O sistema mapeia automaticamente para as classes do backend:

```csharp
// CustomSettings.cs
public class CustomSettings
{
    public string Theme { get; set; }
    public string Colour { get; set; }  // primaryColor
    public string Font { get; set; }
}

// TenantMetadata.cs
public class TenantMetadata
{
    public CustomSettings CustomSettings { get; set; }
}

// Tenant.cs
public class Tenant
{
    public TenantMetadata Metadata { get; set; }
}
```

## Fluxo de Funcionamento

1. **Inicialização**:
   - Sistema detecta tenant atual (localStorage, JWT, etc.)
   - Carrega configurações do backend
   - Aplica tema correspondente

2. **Configuração**:
   - Admin acessa painel de parâmetros
   - Seleciona tab "Tema e Aparência"
   - Configura cores, fontes, tema base

3. **Preview**:
   - Mudanças aplicadas instantaneamente
   - Preview temporário sem salvar
   - Opção de cancelar e restaurar

4. **Persistência**:
   - Salvar no backend via API
   - Aplicação definitiva do tema
   - Carregamento automático em futuras sessões

## Personalização Avançada

### CSS Personalizado

Cada tenant pode ter CSS adicional:

```css
/* Exemplo de CSS personalizado */
.tenant-custom {
  border-radius: 10px;
  box-shadow: 0 4px 8px rgba(0,0,0,0.1);
}

.custom-header {
  background: linear-gradient(45deg, var(--primary-color), var(--secondary-color));
}
```

### Logos Personalizados

```typescript
// Configurar logo do tenant
const themeSettings: TenantThemeSettings = {
  tenantId: 'hotel-abc',
  logoPath: 'https://cdn.example.com/logos/hotel-abc.png',
  // ... outras configurações
};
```

## Considerações de Segurança

1. **Validação de CSS**: Sanitizar CSS customizado
2. **URLs de Logo**: Validar URLs de imagens
3. **Autorização**: Verificar permissões do tenant
4. **Escape de XSS**: Sanitizar inputs de cor e CSS

## Troubleshooting

### Tema não carrega
- Verificar se tenantId está correto
- Verificar conectividade com API
- Verificar logs do console

### Cores não aplicam
- Verificar se variáveis CSS estão sendo atualizadas
- Verificar se componentes usam var(--primary-color)
- Verificar especificidade CSS

### Preview não funciona
- Verificar se originalTheme está sendo salvo
- Verificar se restoreOriginalTheme é chamado
- Verificar Observable subscriptions

## Extensões Futuras

1. **Temas Sazonais**: Temas automáticos por época
2. **Modo Escuro/Claro**: Toggle automático
3. **Temas por Departamento**: Temas específicos por área
4. **A/B Testing**: Testes de diferentes temas
5. **Importação/Exportação**: Backup de configurações
