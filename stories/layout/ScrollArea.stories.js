import { stack, section, note } from '../_helpers.js';

// i18n: local copy, English by default, pt-BR via the `locale` global.
const copy = {
  en: {
    label: 'Order history',
    hint: 'Native scrolling with a tokenized scrollbar: wheel, touch and keyboard (focus the region, then arrows/PageUp/PageDown) all stay native. The fade marks edges with hidden content.',
    entries: [
      'Order opened by the front desk',
      'Vehicle checked in — photos attached',
      'Diagnosis: front brake pads worn',
      'Quote sent to the customer',
      'Quote approved on WhatsApp',
      'Parts picked from stock',
      'Service started in bay 2',
      'Road test completed',
      'Invoice issued',
      'Vehicle delivered',
    ],
    horizontal: 'Horizontal',
    horizontalLabel: 'Week schedule',
    days: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
    plain: 'Without fade',
  },
  'pt-BR': {
    label: 'Histórico da ordem',
    hint: 'Scroll nativo com scrollbar tokenizada: roda, toque e teclado (foque a região e use setas/PageUp/PageDown) continuam nativos. O fade marca as bordas com conteúdo escondido.',
    entries: [
      'Ordem aberta pela recepção',
      'Veículo recebido — fotos anexadas',
      'Diagnóstico: pastilhas dianteiras gastas',
      'Orçamento enviado ao cliente',
      'Orçamento aprovado no WhatsApp',
      'Peças separadas do estoque',
      'Serviço iniciado no box 2',
      'Teste de rodagem concluído',
      'Nota emitida',
      'Veículo entregue',
    ],
    horizontal: 'Horizontal',
    horizontalLabel: 'Agenda da semana',
    days: ['Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb', 'Dom'],
    plain: 'Sem fade',
  },
};

const t = (globals) => copy[globals?.locale] ?? copy.en;

const frame = 'border:var(--aet-border-width) solid var(--aet-color-border);'
  + 'border-radius:var(--aet-radius-md);background:var(--aet-color-surface)';

const entries = (c) => `<ol style="margin:0;padding:var(--aet-space-4);padding-inline-start:var(--aet-space-8);
    display:flex;flex-direction:column;gap:var(--aet-space-3)">
    ${c.entries.map((entry) => `<li>${entry}</li>`).join('')}
  </ol>`;

export default {
  title: 'Components/Layout/ScrollArea',
  tags: ['autodocs'],
  parameters: {
    docs: { description: { component: 'Scrollable region with the native scrollbar dressed in language tokens, optional edge fade, and a focusable, labelled viewport. No fake thumb — native scroll and accessibility are preserved.' } },
  },
  render: (args, { globals }) => {
    const c = t(globals);
    return stack(`
      ${note(c.hint)}
      <aet-scroll-area label="${c.label}" fade style="${frame};height:calc(var(--aet-space-16) * 3);max-width:28rem">
        ${entries(c)}
      </aet-scroll-area>`);
  },
};

export const Playground = {};

export const Horizontal = {
  render: (args, { globals }) => {
    const c = t(globals);
    const days = c.days.map((day) => `<div style="flex:0 0 9rem;padding:var(--aet-space-4);
        border-inline-end:var(--aet-border-width) solid var(--aet-color-border)"><strong>${day}</strong></div>`).join('');
    return stack(section(c.horizontal, `
      <aet-scroll-area label="${c.horizontalLabel}" orientation="horizontal" fade
                       style="${frame};max-width:28rem">
        <div style="display:flex">${days}</div>
      </aet-scroll-area>`));
  },
};

export const WithoutFade = {
  render: (args, { globals }) => {
    const c = t(globals);
    return stack(section(c.plain, `
      <aet-scroll-area label="${c.label}"
                       style="${frame};height:calc(var(--aet-space-16) * 3);max-width:28rem">
        ${entries(c)}
      </aet-scroll-area>`));
  },
};
