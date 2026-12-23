import { stack, section, note, el } from '../_helpers.js';

// i18n: local copy, English by default, pt-BR via the `locale` global.
const copy = {
  en: {
    label: 'Work orders',
    hint: 'Drag a card, or focus it and press Space to pick it up, '
      + 'arrow keys to move, Space to drop, Escape to cancel.',
    columns: [
      { value: 'intake', label: 'Intake' },
      { value: 'doing', label: 'In progress', wip: 3 },
      { value: 'parts', label: 'Waiting for parts' },
      { value: 'done', label: 'Done' },
    ],
    cards: {
      intake: [
        ['os-1051', 'WO-1051 · Fiat Argo 1.0', 'Oil and filters — plate QWE4R56', 'Today 16:00', 'info'],
        ['os-1052', 'WO-1052 · Hyundai HB20', 'Brake noise inspection — plate RTY7U89', 'Tomorrow', 'neutral'],
      ],
      doing: [
        ['os-1042', 'WO-1042 · VW Gol 1.0', 'Clutch replacement — plate ABC1D23', 'Urgent', 'danger'],
        ['os-1045', 'WO-1045 · Toyota Corolla', 'Timing belt kit — plate FGH2J34', 'Due 17:30', 'warning'],
        ['os-1047', 'WO-1047 · Chevrolet Onix', 'Alternator repair — plate KLM5N67', 'Bay 2', 'neutral'],
      ],
      parts: [
        ['os-1038', 'WO-1038 · Jeep Renegade', 'Shock absorbers on order — plate PQR8S90', 'ETA Friday', 'warning'],
      ],
      done: [
        ['os-1031', 'WO-1031 · Ford Ka', 'Battery replaced — plate TUV1W23', 'Ready for pickup', 'success'],
      ],
    },
    picked: 'Picked up {card}. Arrow keys move, Space drops, Escape cancels.',
    moved: '{card}, {column}, position {index} of {count}.',
    dropped: 'Dropped {card} in {column}, position {index} of {count}.',
    cancelled: 'Move cancelled. {card} returned to {column}.',
    wipBlocked: '{column} is at its WIP limit of {wip}.',
    cardsLabel: '{count} cards',
    wipLabel: 'WIP limit {wip}',
    overLabel: 'Over WIP limit',
    emptyLabel: 'No work orders',
    instructions: 'Press Space to pick up this card, arrow keys to move it, '
      + 'Space again to drop, Escape to cancel.',
    logEmpty: 'Move a card to see the aet-move event the app would persist.',
    logMove: (value, from, to, index) =>
      `aet-move: ${value} ${from} → ${to} at index ${index}`,
    wipTitle: 'WIP limit reached',
    wipNote: 'In progress is capped at 3: try moving another card into it '
      + 'by keyboard or drag — the move is blocked and announced. '
      + 'Reordering inside the column stays free.',
    disabledTitle: 'Disabled board',
  },
  'pt-BR': {
    label: 'Ordens de serviço',
    hint: 'Arraste um card, ou foque nele e pressione Espaço para pegar, '
      + 'setas para mover, Espaço para soltar, Esc para cancelar.',
    columns: [
      { value: 'intake', label: 'Entrada' },
      { value: 'doing', label: 'Em execução', wip: 3 },
      { value: 'parts', label: 'Aguardando peças' },
      { value: 'done', label: 'Prontas' },
    ],
    cards: {
      intake: [
        ['os-1051', 'OS-1051 · Fiat Argo 1.0', 'Óleo e filtros — placa QWE4R56', 'Hoje 16:00', 'info'],
        ['os-1052', 'OS-1052 · Hyundai HB20', 'Inspeção de ruído no freio — placa RTY7U89', 'Amanhã', 'neutral'],
      ],
      doing: [
        ['os-1042', 'OS-1042 · VW Gol 1.0', 'Troca de embreagem — placa ABC1D23', 'Urgente', 'danger'],
        ['os-1045', 'OS-1045 · Toyota Corolla', 'Kit correia dentada — placa FGH2J34', 'Entrega 17:30', 'warning'],
        ['os-1047', 'OS-1047 · Chevrolet Onix', 'Reparo do alternador — placa KLM5N67', 'Box 2', 'neutral'],
      ],
      parts: [
        ['os-1038', 'OS-1038 · Jeep Renegade', 'Amortecedores encomendados — placa PQR8S90', 'Chega sexta', 'warning'],
      ],
      done: [
        ['os-1031', 'OS-1031 · Ford Ka', 'Bateria trocada — placa TUV1W23', 'Pronto p/ retirada', 'success'],
      ],
    },
    picked: 'Pegou {card}. Setas movem, Espaço solta, Esc cancela.',
    moved: '{card}, {column}, posição {index} de {count}.',
    dropped: 'Soltou {card} em {column}, posição {index} de {count}.',
    cancelled: 'Movimento cancelado. {card} voltou para {column}.',
    wipBlocked: '{column} está no limite WIP de {wip}.',
    cardsLabel: '{count} cards',
    wipLabel: 'Limite WIP {wip}',
    overLabel: 'Acima do limite WIP',
    emptyLabel: 'Nenhuma ordem de serviço',
    instructions: 'Pressione Espaço para pegar este card, setas para mover, '
      + 'Espaço de novo para soltar, Esc para cancelar.',
    logEmpty: 'Mova um card para ver o evento aet-move que o app persistiria.',
    logMove: (value, from, to, index) =>
      `aet-move: ${value} ${from} → ${to} no índice ${index}`,
    wipTitle: 'Limite WIP atingido',
    wipNote: 'Em execução está limitado a 3: tente mover outro card para lá '
      + 'pelo teclado ou arrastando — o movimento é bloqueado e anunciado. '
      + 'Reordenar dentro da coluna continua livre.',
    disabledTitle: 'Quadro desabilitado',
  },
};

const t = (globals) => copy[globals?.locale] ?? copy.en;

const boardAttrs = (c, extra = '') => `label="${c.label}" hint="${c.hint}" ${extra}
  picked-label="${c.picked}" moved-label="${c.moved}"
  dropped-label="${c.dropped}" cancelled-label="${c.cancelled}"
  wip-blocked-label="${c.wipBlocked}" cards-label="${c.cardsLabel}"
  wip-label="${c.wipLabel}" over-label="${c.overLabel}"
  empty-label="${c.emptyLabel}" card-instructions="${c.instructions}"`;

const boardHtml = (c, extra = '') => `
  <aet-kanban ${boardAttrs(c, extra)} style="height:26rem">
    ${c.columns.map((column) => `
      <aet-kanban-column label="${column.label}" value="${column.value}"
        ${column.wip ? `wip="${column.wip}"` : ''}>
        ${(c.cards[column.value] || []).map(([value, label, description, badge, variant]) => `
          <aet-kanban-card label="${label}" value="${value}" description="${description}">
            <aet-badge variant="${variant}">${badge}</aet-badge>
          </aet-kanban-card>`).join('')}
      </aet-kanban-column>`).join('')}
  </aet-kanban>`;

export default {
  title: 'Components/Data/Kanban',
  tags: ['autodocs'],
  parameters: {
    docs: { description: { component: 'Declarative kanban board (aet-kanban + aet-kanban-column + aet-kanban-card). HTML5 drag-and-drop plus a complete keyboard alternative with aria-live announcements, optional per-column WIP limits, and aet-move events.' } },
  },
  render: (args, { globals }) => {
    const c = t(globals);
    return el(`
      ${boardHtml(c)}
      <p class="log" style="margin:var(--aet-space-3) 0 0;color:var(--aet-color-text-muted);font-size:var(--aet-size-sm)">${c.logEmpty}</p>`,
    (root) => {
      const log = root.querySelector('.log');
      root.querySelector('aet-kanban').addEventListener('aet-move', (event) => {
        const { value, from, to } = event.detail;
        log.textContent = c.logMove(value, from.value, to.value, to.index);
      });
    });
  },
};

export const Playground = {};

export const WipLimit = {
  render: (args, { globals }) => {
    const c = t(globals);
    return stack(section(c.wipTitle, `${note(c.wipNote)}${boardHtml(c)}`));
  },
};

export const Disabled = {
  render: (args, { globals }) => {
    const c = t(globals);
    return stack(section(c.disabledTitle, boardHtml(c, 'disabled')));
  },
};
