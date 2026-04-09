# Como Foi Criado o Tema no GescolarApp

Este documento explica, de forma prática, como o tema visual deste sistema foi montado para poderes replicar noutro projeto Angular.

## 1) Stack visual usada

O tema atual combina 3 camadas:

- Tailwind CSS para utilitários e layout moderno
- Angular Material para componentes (`mat-sidenav`, `mat-icon`, `mat-menu`, etc.)
- Bootstrap para compatibilidade com partes antigas do sistema

## 2) Ficheiros-chave do tema

Os pontos principais estão nestes ficheiros:

- `tailwind.config.js`: mapeamento de cores do tema com variáveis CSS
- `src/styles.scss`: tokens globais (`:root`), imports e estilos globais (`@apply`)
- `src/app/pages/nav/nav.component.html`: layout principal (topbar + sidebar)
- `src/app/pages/nav/nav.component.scss`: ajustes locais (altura, scrollbar)
- `src/app/pages/login/login.component.html`: exemplo de aplicação visual do tema
- `angular.json`: registo de estilos globais carregados no build/test

## 3) Como o tema foi estruturado

### 3.1. Definição de tokens de cor globais

No `src/styles.scss` foram criadas variáveis CSS em `:root`:

```scss
:root {
  --color-primary: #3b82f6;
  --color-primary-hover: #2563eb;
  --color-background: #f9fafb;
  --color-surface: #ffffff;
  --color-text-main: #1f2937;
  --color-text-muted: #6b7280;
  --color-border: #e5e7eb;
}
```

Isto permite trocar o tema inteiro mudando apenas esses valores.

### 3.2. Ligação dos tokens ao Tailwind

No `tailwind.config.js`, as cores do Tailwind foram ligadas a essas variáveis:

```js
colors: {
  'tema-primario': 'var(--color-primary)',
  'tema-primario-hover': 'var(--color-primary-hover)',
  'tema-fundo': 'var(--color-background)',
  'tema-superficie': 'var(--color-surface)',
  'tema-texto-principal': 'var(--color-text-main)',
  'tema-texto-mutado': 'var(--color-text-muted)',
  'tema-borda': 'var(--color-border)',
}
```

Por isso aparecem classes como:

- `bg-tema-fundo`
- `bg-tema-superficie`
- `text-tema-texto-principal`
- `border-tema-borda`

### 3.3. Estilos globais com Tailwind + SCSS

No `src/styles.scss` existem:

- diretivas Tailwind (`@tailwind base; @tailwind components; @tailwind utilities;`)
- imports de Angular Material e Bootstrap
- regras globais para tabelas, botões e paginação usando `@apply`

Exemplo (padronização visual das tabelas):

```scss
table, .content-table {
  @apply min-w-full bg-tema-superficie rounded-xl shadow-none border-collapse text-sm text-left text-tema-texto-principal border-0;
}
```

### 3.4. Construção do layout principal (topbar + sidebar)

No `src/app/pages/nav/nav.component.html` o tema foi aplicado com utilitários Tailwind:

- Topbar clara (`bg-tema-superficie`, `border-tema-borda`)
- Sidebar escura (`bg-slate-900`) com estados de hover e item ativo
- Paleta consistente em botões, labels e secções

Também foi usada lógica Angular para comportamento visual:

- colapsar/expandir sidebar (`isCollapsed`)
- secções expansíveis (`isRelatoriosOpen`)
- mostrar menus por perfil de utilizador

### 3.5. Exemplo de página com o mesmo tema

No `src/app/pages/login/login.component.html` foi seguido o mesmo padrão:

- card com `bg-tema-superficie` e `border-tema-borda`
- campos com `focus:ring-tema-primario`
- botão principal com `bg-tema-primario-hover`

Isso mostra como replicar o tema em novas telas sem reinventar estilos.

## 4) Checklist para replicar noutro sistema

1. Instalar dependências de estilo:

```bash
npm install tailwindcss postcss autoprefixer @angular/material bootstrap
```

2. Garantir Tailwind ativo no `styles.scss`:

```scss
@tailwind base;
@tailwind components;
@tailwind utilities;
```

3. Criar tokens em `:root` no ficheiro global (`styles.scss`).
4. Mapear os tokens em `tailwind.config.js` com nomes semânticos (`tema-*`).
5. Registar estilos globais no `angular.json` (secção `build.options.styles`).
6. Criar um layout base (topbar + sidebar) usando classes utilitárias e estados Angular.
7. Padronizar componentes repetidos (tabelas, botões, formulários) com `@apply`.
8. Reutilizar sempre as classes semânticas (`bg-tema-*`, `text-tema-*`, `border-tema-*`).

## 5) Regra prática para manter o tema consistente

Sempre que precisares de nova tela:

- Primeiro usar classes semânticas do tema (não hardcode de cor)
- Depois ajustar espaçamento e tipografia com utilitários Tailwind
- Só no fim criar CSS específico do componente, se necessário

## 6) Resultado

O tema foi criado como um sistema híbrido e progressivo:

- Base antiga continua funcional (Bootstrap/Material)
- Nova camada visual moderna é aplicada com Tailwind
- Tokens CSS centralizam a identidade visual e facilitam réplica

Se quiseres, no próximo passo posso criar também um segundo documento com versão "receita rápida" (10-15 minutos) para aplicar este mesmo tema num projeto Angular novo do zero.

## 7) Kit replicavel para outros sistemas

Foi criado um kit pronto a reutilizar nesta pasta:

- `docs/theme-replicavel/theme.tokens.scss`
- `docs/theme-replicavel/tailwind.theme.extend.js`
- `docs/theme-replicavel/theme.utilities.scss`

### Como usar o kit noutro projeto Angular

1. Copiar os 3 ficheiros do kit para o novo projeto.
2. No `src/styles.scss` do novo projeto:

```scss
@import "./styles/theme.tokens";
@import "./styles/theme.utilities";
```

3. No `tailwind.config.js` do novo projeto, juntar o bloco de `extend.colors` do ficheiro `tailwind.theme.extend.js`.
4. Garantir no `angular.json` que `src/styles.scss` esta na lista `projects.<teu-projeto>.architect.build.options.styles`.
5. Usar no HTML as classes semanticas do tema:

- `bg-tema-fundo`
- `bg-tema-superficie`
- `text-tema-texto-principal`
- `text-tema-texto-mutado`
- `border-tema-borda`
- `bg-tema-primario`
- `bg-tema-primario-hover`

## 8) Receita rapida (10-15 minutos)

1. Instalar dependencias:

```bash
npm install tailwindcss postcss autoprefixer @angular/material bootstrap material-design-icons
```

2. Ativar Tailwind no `src/styles.scss` (se ainda nao estiver ativo).
3. Colocar tokens + utilitarios globais (`theme.tokens.scss` e `theme.utilities.scss`).
4. Mapear as cores no `tailwind.config.js` usando variaveis CSS.
5. Aplicar o layout base (topbar + sidebar) com classes `tema-*`.
6. Testar visualmente: login, tabelas, botoes e side menu.

## 9) Padrao recomendado para multiplos sistemas teus

Para manter consistencia entre varios sistemas, usa esta estrategia:

1. Manter um unico kit de tema (como o desta pasta).
2. Sempre que mudares o branding, alterar primeiro os tokens em `theme.tokens.scss`.
3. Nunca hardcode de cor em componentes, usar sempre classes `tema-*`.
4. Versionar o kit e replicar por release (ex.: `tema-v1`, `tema-v2`).

Assim consegues aplicar o mesmo tema em todos os teus sistemas com minimo retrabalho.
