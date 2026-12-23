import '../tokens/aether.css';
import '../src/components.css';
import '../src/index.js';
import './preview.css';
import { readGlobals } from '../stories/docs/globals.js';

/**
 * Atributos data-aether-* no <html> do iframe, sincronizados com a
 * toolbar (URL do manager). É o que faz as margens das Docs geradas
 * (.sbdocs-wrapper/.sbdocs-content, fora do wrapper do decorator)
 * acompanharem linguagem/modo/tema via preview.css — antes ficavam
 * brancas em Dark. Polling curto porque globals mudam sem reload.
 */
function syncRootAttrs() {
  try {
    const g = readGlobals();
    const root = document.documentElement;
    root.setAttribute('data-aether-language', g.language);
    if (g.language === 'fun') root.setAttribute('data-aether-mode', g.mode);
    else if (g.language === 'glass') root.setAttribute('data-aether-mode', g.glassMode || 'liquid');
    else root.removeAttribute('data-aether-mode');
    root.setAttribute('data-aether-theme', g.theme);
    root.setAttribute('data-aether-density', g.density);
  } catch { /* fora do browser: nada a sincronizar */ }
}
if (typeof document !== 'undefined') {
  syncRootAttrs();
  setInterval(syncRootAttrs, 250);
}

/**
 * AETHER — Storybook preview.
 * Axes: language (glass|fun|mdl|minimal), mode (Fun) / glassMode (Glass),
 * contextual toolbar addon, theme, density, locale (en|pt-BR).
 * The canvas carries a depth backdrop so Glass has something to refract.
 */
const preview = {
  parameters: {
    layout: 'fullscreen',
    controls: { matchers: { color: /(background|color)$/i, date: /Date$/i } },
    docs: { toc: true },
    a11y: { test: 'todo' },
    options: {
      storySort: {
        order: [
          'Introduction', 'Languages', 'Tokens', 'Accessibility', 'AI Usage',
          'Components', ['Actions', 'Forms', 'Feedback', 'Layout', 'Data', 'Navigation'],
          'Experiment', '*',
        ],
      },
    },
  },
  globalTypes: {
    language: {
      defaultValue: 'glass',
      description: 'AETHER design language',
      toolbar: {
        title: 'Language', icon: 'paintbrush', dynamicTitle: true,
        items: [
          { value: 'glass', title: 'Glass — material & depth' },
          { value: 'fun', title: 'Fun — personality & expression' },
          { value: 'mdl', title: 'MDL — familiarity & productivity' },
          { value: 'minimal', title: 'Minimal — essential & precise' },
        ],
      },
    },
    mode: { defaultValue: 'cartoon', description: 'Fun expressive mode (contextual toolbar, language=fun only)' },
    glassMode: { defaultValue: 'liquid', description: 'Glass mode: liquid (contained) or aero (maximum glassmorphism), language=glass only' },
    theme: {
      defaultValue: 'dark',
      description: 'Theme (orthogonal axis)',
      toolbar: {
        title: 'Theme', icon: 'contrast', dynamicTitle: true,
        items: [{ value: 'dark', title: 'Dark' }, { value: 'light', title: 'Light' }],
      },
    },
    density: {
      defaultValue: 'comfortable',
      description: 'Density (orthogonal axis)',
      toolbar: {
        title: 'Density', icon: 'grid', dynamicTitle: true,
        items: [
          { value: 'comfortable', title: 'Comfortable' },
          { value: 'compact', title: 'Compact' },
        ],
      },
    },
    locale: {
      defaultValue: 'en',
      description: 'Storybook language',
      toolbar: {
        title: 'EN', icon: 'globe', dynamicTitle: true,
        items: [
          { value: 'en', title: 'English' },
          { value: 'pt-BR', title: 'Português (Brasil)' },
        ],
      },
    },
  },
  initialGlobals: { language: 'glass', mode: 'cartoon', glassMode: 'liquid', theme: 'dark', density: 'comfortable', locale: 'en' },
  decorators: [
    (story, context) => {
      const { language, mode, glassMode, theme, density, locale } = context.globals;
      const wrapper = document.createElement('div');
      wrapper.setAttribute('data-aether-language', language);
      if (language === 'fun') wrapper.setAttribute('data-aether-mode', mode);
      else if (language === 'glass') wrapper.setAttribute('data-aether-mode', glassMode || 'liquid');
      wrapper.setAttribute('data-aether-theme', theme);
      wrapper.setAttribute('data-aether-density', density);
      wrapper.lang = locale === 'pt-BR' ? 'pt-BR' : 'en';
      // Canvas pinta com os tokens vigentes (bg + wallpaper sutil para o
      // Glass refratar): trocar linguagem/modo/tema re-veste o fundo junto
      // com o componente. background é UMA declaração — montar com ';'
      // dentro do valor invalidava tudo e o fundo ficava o do Storybook.
      wrapper.style.cssText = [
        'min-height:100vh', 'box-sizing:border-box', 'padding:var(--aet-space-6,1.5rem)',
        // Layout consistente entre linguagens: sem isto o conteúdo
        // inline herdava alinhamento do canvas e mudava de posição
        // (Glass/Fun centralizavam, MDL/Minimal canto superior).
        'display:block', 'text-align:start',
        'color:var(--aet-color-text)', 'font-family:var(--aet-font-sans,system-ui,sans-serif)',
        'font-size:var(--aet-size-md,1rem)', 'line-height:var(--aet-leading-normal,1.55)',
        'background:'
          + 'radial-gradient(60rem 34rem at 12% -8%, color-mix(in srgb, var(--aet-color-accent) 26%, transparent), transparent 62%),'
          + 'radial-gradient(52rem 30rem at 92% 4%, color-mix(in srgb, var(--aet-color-info) 20%, transparent), transparent 60%),'
          + 'radial-gradient(46rem 28rem at 55% 112%, color-mix(in srgb, var(--aet-color-accent) 14%, transparent), transparent 62%),'
          + 'var(--aet-color-bg)',
        'transition:background 240ms ease-out,color 240ms ease-out',
      ].join(';');
      const rendered = story();
      if (typeof rendered === 'string') wrapper.innerHTML = rendered;
      else if (rendered instanceof Node) wrapper.appendChild(rendered);
      return wrapper;
    },
  ],
};

export default preview;
