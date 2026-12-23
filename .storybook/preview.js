import '../tokens/aether.css';
import '../src/components.css';
import '../src/index.js';

/**
 * AETHER — preview global do Storybook.
 *
 * Os quatro eixos do sistema viram controles na toolbar:
 * - language: glass | fun | mdl | minimal  (a filosofia visual)
 * - mode:     cartoon | editorial | geometric | pop  (só afeta o Fun)
 * - theme:    dark | light                 (eixo ortogonal à linguagem)
 * - density:  comfortable | compact        (eixo ortogonal à linguagem)
 *
 * O decorator aplica os atributos data-aether-* num wrapper e pinta o
 * canvas com os tokens semânticos — nenhuma cor literal aqui.
 */

/** @type {import('@storybook/html-vite').Preview} */
const preview = {
  parameters: {
    layout: 'fullscreen',
    controls: {
      matchers: {
        color: /(background|color)$/i,
        date: /Date$/i,
      },
    },
    docs: {
      toc: true,
    },
    a11y: {
      test: 'todo',
    },
  },

  globalTypes: {
    language: {
      description: 'Linguagem de design AETHER',
      toolbar: {
        title: 'Linguagem',
        icon: 'paintbrush',
        items: [
          { value: 'glass', title: 'Glass — material e profundidade' },
          { value: 'fun', title: 'Fun — personalidade e expressão' },
          { value: 'mdl', title: 'MDL — familiaridade e produtividade' },
          { value: 'minimal', title: 'Minimal — essencialidade e precisão' },
        ],
        dynamicTitle: true,
      },
    },
    mode: {
      description: 'Modo expressivo do Fun (só afeta language=fun)',
      toolbar: {
        title: 'Modo Fun',
        icon: 'star',
        items: [
          { value: 'cartoon', title: 'Cartoon' },
          { value: 'editorial', title: 'Editorial' },
          { value: 'geometric', title: 'Geometric' },
          { value: 'pop', title: 'Pop' },
        ],
        dynamicTitle: true,
      },
    },
    theme: {
      description: 'Tema (eixo ortogonal à linguagem)',
      toolbar: {
        title: 'Tema',
        icon: 'contrast',
        items: [
          { value: 'dark', title: 'Dark' },
          { value: 'light', title: 'Light' },
        ],
        dynamicTitle: true,
      },
    },
    density: {
      description: 'Densidade (eixo ortogonal à linguagem)',
      toolbar: {
        title: 'Densidade',
        icon: 'grid',
        items: [
          { value: 'comfortable', title: 'Comfortable' },
          { value: 'compact', title: 'Compact' },
        ],
        dynamicTitle: true,
      },
    },
  },

  initialGlobals: {
    language: 'glass',
    mode: 'cartoon',
    theme: 'dark',
    density: 'comfortable',
  },

  decorators: [
    (story, context) => {
      const { language, mode, theme, density } = context.globals;

      const wrapper = document.createElement('div');
      wrapper.setAttribute('data-aether-language', language);
      wrapper.setAttribute('data-aether-mode', mode);
      wrapper.setAttribute('data-aether-theme', theme);
      wrapper.setAttribute('data-aether-density', density);
      wrapper.style.cssText = [
        'min-height: 100vh',
        'box-sizing: border-box',
        'padding: var(--aet-space-6, 1.5rem)',
        'background: var(--aet-color-bg, var(--aether-color-bg))',
        'color: var(--aet-color-text, var(--aether-color-text))',
        'font-family: var(--aet-font-sans, var(--aether-font-sans, system-ui, sans-serif))',
        'font-size: var(--aet-size-md, 1rem)',
        'line-height: var(--aet-leading-normal, 1.55)',
        'transition: background 200ms ease-out, color 200ms ease-out',
      ].join(';');

      const rendered = story();
      if (typeof rendered === 'string') {
        wrapper.innerHTML = rendered;
      } else if (rendered instanceof Node) {
        wrapper.appendChild(rendered);
      }

      return wrapper;
    },
  ],
};

export default preview;
