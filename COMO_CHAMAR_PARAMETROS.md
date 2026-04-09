# Como Chamar o Componente de Parâmetros

## 🚀 Configuração Concluída

Configurei completamente o sistema para você poder usar o componente de parâmetros. Aqui estão todas as formas de acessar:

## 1. 📍 **Via Rota Direta**

Acesse diretamente pela URL:
```
http://localhost:4200/#/parametros
```

## 2. 🧭 **Via Menu Lateral**

Adicionei o link no menu lateral (sidenav):
- **Ícone**: ⚙️ settings
- **Texto**: "Configurações"
- **Rota**: `/parametros`

## 3. 🔗 **Via Router Navigation (Programaticamente)**

Em qualquer componente TypeScript:

```typescript
import { Router } from '@angular/router';

constructor(private router: Router) {}

navegarParaParametros() {
  this.router.navigate(['/parametros']);
}
```

## 4. 🏷️ **Via RouterLink (Template)**

Em qualquer template HTML:

```html
<!-- Botão simples -->
<button routerLink="/parametros" class="btn btn-primary">
  <i class="fas fa-cog"></i> Configurações
</button>

<!-- Link no menu -->
<a routerLink="/parametros" routerLinkActive="active">
  Configurações do Sistema
</a>

<!-- Com parâmetros ou query strings -->
<a [routerLink]="['/parametros']"
   [queryParams]="{section: 'theme'}">
  Configurar Tema
</a>
```

## 5. 🎨 **Acessar Diretamente o Sistema de Temas**

O componente de parâmetros tem 3 tabs:

### Tab 1: Configurações Gerais
- Configurações básicas do sistema

### Tab 2: Tema e Aparência ⭐
- **Sistema Multi-Tenant de Temas**
- Seleção de tema base (5 opções)
- Personalização de cores
- Configuração de fontes
- Upload de logo
- CSS personalizado
- Preview em tempo real

### Tab 3: Usuários e Permissões
- Gerenciamento de usuários

## 6. 🛠️ **Integração no Seu Sistema**

### No Menu Principal (se tiver):
```html
<li class="nav-item">
  <a class="nav-link" routerLink="/parametros">
    <i class="fas fa-cog"></i>
    <span>Configurações</span>
  </a>
</li>
```

### No Header (se tiver):
```html
<button mat-icon-button [matMenuTriggerFor]="configMenu">
  <mat-icon>settings</mat-icon>
</button>
<mat-menu #configMenu="matMenu">
  <button mat-menu-item routerLink="/parametros">
    <mat-icon>palette</mat-icon>
    <span>Configurações do Sistema</span>
  </button>
</mat-menu>
```

### Como Modal (se preferir):
```typescript
import { MatDialog } from '@angular/material/dialog';
import { ParametrosComponent } from './components/parametros/parametros.component';

constructor(private dialog: MatDialog) {}

abrirParametros() {
  this.dialog.open(ParametrosComponent, {
    width: '90vw',
    height: '90vh',
    maxWidth: '1200px'
  });
}
```

## 7. 🔐 **Permissões de Acesso**

A rota está protegida com `RoleGuard`:
```typescript
{path:'parametros', component: ParametrosComponent, data: { breadcrumb: "Configurações" }, canActivate: [RoleGuard ]}
```

Certifique-se de que o usuário tenha as permissões adequadas.

## 8. 🎯 **Funcionalidades Disponíveis**

Quando acessar `/parametros`, você terá:

✅ **Sistema completo de temas multi-tenant**
✅ **5 temas predefinidos** (Default, Dark, Blue, Green, Corporate)
✅ **Personalização total** de cores e fontes
✅ **Preview em tempo real** sem salvar
✅ **Integração com backend** (API ready)
✅ **CSS customizado** por tenant
✅ **Logo personalizado** por tenant
✅ **Interface responsiva** e amigável

## 9. 🚀 **Para Testar Agora**

1. **Compilar o projeto**:
   ```bash
   ng build
   ```

2. **Servir o projeto**:
   ```bash
   ng serve
   ```

3. **Acessar via menu** ou URL direta:
   ```
   http://localhost:4200/#/parametros
   ```

4. **Testar o sistema de temas**:
   - Clique na tab "Tema e Aparência"
   - Selecione diferentes temas
   - Use o preview
   - Personalize cores
   - Salve as configurações

## 🎉 **Pronto para Usar!**

O sistema está completamente configurado e integrado. Cada tenant poderá ter seu próprio tema personalizado conforme solicitado: **"cada tenant tenha seu tema, cor, no sistema"** ✨
