/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./src/**/*.{html,ts,scss}'],
  theme: {
    extend: {
      colors: {
        // Cores principais
        'tema-primario':          'var(--color-primary)',
        'tema-primario-hover':    'var(--color-primary-hover)',
        'tema-primario-claro':    'var(--color-primary-light)',
        'tema-secundario':        'var(--color-secondary)',
        'tema-destaque':          'var(--color-accent)',

        // Estados semanticos
        'tema-sucesso':           'var(--color-success)',
        'tema-aviso':             'var(--color-warning)',
        'tema-perigo':            'var(--color-danger)',

        // Superficies e fundo
        'tema-fundo':             'var(--color-background)',
        'tema-superficie':        'var(--color-surface)',
        'tema-superficie-elevada': 'var(--color-surface-raised)',

        // Texto
        'tema-texto-principal':   'var(--color-text-main)',
        'tema-texto-mutado':      'var(--color-text-muted)',
        'tema-texto-sutil':       'var(--color-text-subtle)',

        // Bordas
        'tema-borda':             'var(--color-border)',
        'tema-borda-foco':        'var(--color-border-focus)',
      }
    }
  },
  plugins: []
};
