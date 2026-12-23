import { stack, section, note } from '../_helpers.js';

// i18n: local copy, English by default, pt-BR via the `locale` global.
const copy = {
  en: {
    label: 'Install and run',
    languages: 'Languages',
    lineNumbersWrap: 'Line numbers and wrap',
    note: 'Lightweight built-in highlighting (js, html, css, bash, json, generic) using semantic tokens only. Copy gives visual and screen-reader feedback.',
  },
  'pt-BR': {
    label: 'Instalar e rodar',
    languages: 'Linguagens',
    lineNumbersWrap: 'Números de linha e quebra',
    note: 'Highlight próprio e leve (js, html, css, bash, json, genérico) só com tokens semânticos. Copiar dá feedback visual e para leitor de tela.',
  },
};

const t = (globals) => copy[globals?.locale] ?? copy.en;

export default {
  title: 'Components/Data/CodeBlock',
  tags: ['autodocs'],
  parameters: {
    docs: {
      description: {
        component: 'Code block with copy button, optional line numbers and wrap, and built-in token-based highlighting.',
      },
    },
  },
  argTypes: {
    language: { control: 'select', options: ['js', 'html', 'css', 'bash', 'json'], description: 'Highlighting language.' },
    lineNumbers: { control: 'boolean', description: 'Show line numbers (aria-hidden).' },
    wrap: { control: 'boolean', description: 'Wrap long lines instead of scrolling.' },
  },
  args: { language: 'bash', lineNumbers: false, wrap: false },
  render: ({ language, lineNumbers, wrap }, { globals }) => {
    const c = t(globals);
    return `<aet-code-block language="${language}" label="${c.label}"${lineNumbers ? ' line-numbers' : ''}${wrap ? ' wrap' : ''}>
      npm install aether-ds
      npm run storybook
    </aet-code-block>`;
  },
};

export const Playground = {};

export const Languages = {
  render: (args, { globals }) => {
    const c = t(globals);
    return stack(
      section(c.languages, `
        <aet-code-block language="js" label="app.js">
          // Open the work order
          const order = await api.open({ plate: 'ABC1D23', priority: 2 });
          if (order.ok) toast.success('Work order created');
        </aet-code-block>
        <aet-code-block language="html" label="index.html">
          &lt;aet-button variant="primary"&gt;Save&lt;/aet-button&gt;
        </aet-code-block>
        <aet-code-block language="css" label="theme.css">
          .card { padding: var(--aet-space-4); border-radius: var(--aet-radius-lg); }
        </aet-code-block>`) +
      section(c.lineNumbersWrap, `
        <aet-code-block language="js" label="long-line.js" line-numbers wrap>
          const message = 'A very long line that wraps instead of scrolling horizontally when the wrap attribute is present on the component';
          console.log(message);
        </aet-code-block>`) +
      note(c.note),
    );
  },
};
