import { stack, row, section, note, el } from '../_helpers.js';

// i18n: local copy, English by default, pt-BR via the `locale` global.
const copy = {
  en: {
    label: 'Resize panels',
    hint: 'Drag the divider, or focus it and use arrows (Shift = bigger step), Home/End, PageUp/PageDown. Enter or double-click collapses the list.',
    list: 'Orders',
    detail: 'Order #1042',
    orders: ['#1042 — brake pads', '#1043 — oil change', '#1044 — alignment', '#1045 — battery'],
    body: 'Customer reported noise when braking. Pads at 2 mm; discs within tolerance. Quote approved, parts in stock.',
    collapse: 'Collapse list',
    expand: 'Expand list',
    vertical: 'Vertical (stacked)',
    top: 'Console',
    bottom: 'Output',
    persisted: 'Persisted layout',
    persistedNote: 'This one uses persist="aether-story-split": resize it and reload the story — the split is restored from localStorage.',
  },
  'pt-BR': {
    label: 'Redimensionar painéis',
    hint: 'Arraste o divisor, ou foque nele e use setas (Shift = passo maior), Home/End, PageUp/PageDown. Enter ou duplo clique colapsa a lista.',
    list: 'Ordens',
    detail: 'Ordem #1042',
    orders: ['#1042 — pastilhas de freio', '#1043 — troca de óleo', '#1044 — alinhamento', '#1045 — bateria'],
    body: 'Cliente relatou ruído ao frear. Pastilhas com 2 mm; discos dentro da tolerância. Orçamento aprovado, peças em estoque.',
    collapse: 'Colapsar lista',
    expand: 'Expandir lista',
    vertical: 'Vertical (empilhado)',
    top: 'Console',
    bottom: 'Saída',
    persisted: 'Layout persistido',
    persistedNote: 'Este usa persist="aether-story-split": redimensione e recarregue a story — a divisão volta do localStorage.',
  },
};

const t = (globals) => copy[globals?.locale] ?? copy.en;

const pane = 'padding:var(--aet-space-4);height:100%;box-sizing:border-box';
const frame = 'height:18rem;border:var(--aet-border-width) solid var(--aet-color-border);'
  + 'border-radius:var(--aet-radius-md);background:var(--aet-color-surface);overflow:hidden';

const listPane = (c) => `<div slot="start" style="${pane}">
    <strong>${c.list}</strong>
    <ul style="margin:var(--aet-space-2) 0 0;padding-inline-start:var(--aet-space-4)">
      ${c.orders.map((order) => `<li>${order}</li>`).join('')}
    </ul>
  </div>`;
const detailPane = (c) => `<div slot="end" style="${pane}">
    <strong>${c.detail}</strong>
    <p style="margin:var(--aet-space-2) 0 0;color:var(--aet-color-text-muted)">${c.body}</p>
  </div>`;

export default {
  title: 'Components/Layout/SplitPane',
  tags: ['autodocs'],
  parameters: {
    docs: { description: { component: 'Two panes with a draggable, fully keyboard-operable separator (window splitter APG): value/min/max in percent, collapse, optional localStorage persistence.' } },
  },
  render: (args, { globals }) => {
    const c = t(globals);
    return el(stack(`
      ${note(c.hint)}
      <aet-split-pane id="split" label="${c.label}" value="35" min="20" max="80" collapsible style="${frame}">
        ${listPane(c)}
        ${detailPane(c)}
      </aet-split-pane>
      ${row(`<aet-button id="toggle" variant="secondary">${c.collapse}</aet-button>
             <span id="value" role="status" style="color:var(--aet-color-text-muted)">35%</span>`)}`),
    (root) => {
      const split = root.querySelector('#split');
      const toggle = root.querySelector('#toggle');
      const value = root.querySelector('#value');
      toggle.addEventListener('click', () => split.toggleCollapse());
      split.addEventListener('aet-resize', (event) => {
        value.textContent = event.detail.collapsed
          ? c.collapse : `${Math.round(event.detail.value)}%`;
        toggle.textContent = event.detail.collapsed ? c.expand : c.collapse;
      });
    });
  },
};

export const Playground = {};

export const Vertical = {
  render: (args, { globals }) => {
    const c = t(globals);
    return stack(section(c.vertical, `
      <aet-split-pane label="${c.label}" orientation="vertical" value="60" min="25" max="85" style="${frame}">
        <div slot="start" style="${pane}"><strong>${c.top}</strong></div>
        <div slot="end" style="${pane}"><strong>${c.bottom}</strong></div>
      </aet-split-pane>`));
  },
};

export const Persisted = {
  render: (args, { globals }) => {
    const c = t(globals);
    return stack(section(c.persisted, `
      ${note(c.persistedNote)}
      <aet-split-pane label="${c.label}" value="40" min="20" max="80" collapsible
                      persist="aether-story-split" style="${frame}">
        ${listPane(c)}
        ${detailPane(c)}
      </aet-split-pane>`));
  },
};
