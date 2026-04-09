/**
 * tailwind.theme.extend.js
 * Kit reutilizável - Extensão de cores do Tailwind
 * --------------------------------------------------
 * Uso num projeto novo, dentro de tailwind.config.js:
 *
 *   const themeExtend = require('./docs/theme-replicavel/tailwind.theme.extend');
 *
 *   module.exports = {
 *     theme: {
 *       extend: {
 *         colors: themeExtend.colors,
 *       }
 *     }
 *   };
 */

module.exports = {
  /**
   * Mapeamento de cores semanticas ligadas a variaveis CSS do tema.
   * Funcionam automaticamente quando os tokens :root sao alterados.
   *
   * Exemplos de uso no HTML:
   *   <div class="bg-tema-superficie border border-tema-borda">
   *   <p class="text-tema-texto-principal">Titulo</p>
   *   <button class="bg-tema-primario hover:bg-tema-primario-hover text-white">Guardar</button>
   *   <span class="text-tema-sucesso">Guardado com sucesso</span>
   */
  colors: {
    // Cores principais
    'tema-primario':            'var(--color-primary)',
    'tema-primario-hover':      'var(--color-primary-hover)',
    'tema-primario-claro':      'var(--color-primary-light)',
    'tema-secundario':          'var(--color-secondary)',
    'tema-destaque':            'var(--color-accent)',

    // Estados semanticos
    'tema-sucesso':             'var(--color-success)',
    'tema-aviso':               'var(--color-warning)',
    'tema-perigo':              'var(--color-danger)',

    // Superficies e fundo
    'tema-fundo':               'var(--color-background)',
    'tema-superficie':          'var(--color-surface)',
    'tema-superficie-elevada':  'var(--color-surface-raised)',

    // Texto
    'tema-texto-principal':     'var(--color-text-main)',
    'tema-texto-mutado':        'var(--color-text-muted)',
    'tema-texto-sutil':         'var(--color-text-subtle)',

    // Bordas
    'tema-borda':               'var(--color-border)',
    'tema-borda-foco':          'var(--color-border-focus)',
  },
};
