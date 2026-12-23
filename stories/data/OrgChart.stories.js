import { stack, section, note, el } from '../_helpers.js';

// i18n: local copy, English by default, pt-BR via the `locale` global.
const copy = {
  en: {
    locale: 'en',
    label: 'Workshop team',
    playground: 'Hierarchy with collapsible subtrees',
    empty: 'Empty / invalid JSON',
    data: {
      id: 'owner', label: 'Ana', role: 'Owner',
      children: [
        { id: 'ops', label: 'Bruno', role: 'Operations', children: [
          { id: 'mech-1', label: 'Carla', role: 'Mechanic' },
          { id: 'mech-2', label: 'Diego', role: 'Mechanic' },
        ] },
        { id: 'sales', label: 'Elisa', role: 'Sales', children: [
          { id: 'support', label: 'Fabio', role: 'Support' },
        ] },
      ],
    },
    note: 'The visual tree is a real nested list: each node is a button emitting aet-select, each subtree has a collapse button with aria-expanded. Arrow keys move between visible nodes; Left/Right collapse and expand.',
  },
  'pt-BR': {
    locale: 'pt-BR',
    label: 'Equipe da oficina',
    playground: 'Hierarquia com subárvores colapsáveis',
    empty: 'Vazio / JSON inválido',
    data: {
      id: 'owner', label: 'Ana', role: 'Proprietária',
      children: [
        { id: 'ops', label: 'Bruno', role: 'Operações', children: [
          { id: 'mech-1', label: 'Carla', role: 'Mecânica' },
          { id: 'mech-2', label: 'Diego', role: 'Mecânico' },
        ] },
        { id: 'sales', label: 'Elisa', role: 'Vendas', children: [
          { id: 'support', label: 'Fabio', role: 'Suporte' },
        ] },
      ],
    },
    note: 'A árvore visual é uma lista aninhada real: cada nó é um botão que emite aet-select e cada subárvore tem botão de colapso com aria-expanded. Setas movem entre nós visíveis; esquerda/direita colapsam e expandem.',
  },
};

const t = (globals) => copy[globals?.locale] ?? copy.en;

export default {
  title: 'Components/Data/OrgChart',
  tags: ['autodocs'],
  parameters: {
    docs: { description: { component: 'Organization chart with tokenized CSS connectors. The visual tree is the semantic structure (nested list, node buttons, aria-expanded collapse toggles) — no duplicated accessible copy. Emits aet-select and aet-toggle.' } },
  },
  render: (args, { globals }) => {
    const c = t(globals);
    return el(
      stack(
        section(c.playground, `
          <aet-org-chart label="${c.label}" locale="${c.locale}"></aet-org-chart>`) +
        note(c.note),
      ),
      (root) => { root.querySelector('aet-org-chart').data = c.data; },
    );
  },
};

export const Playground = {};

export const States = {
  render: (args, { globals }) => {
    const c = t(globals);
    return stack(
      section(c.empty, `
        <aet-org-chart label="${c.label}" locale="${c.locale}" data="not-json"></aet-org-chart>`),
    );
  },
};
