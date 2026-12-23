import { stack, row, section, note, el } from '../_helpers.js';
import '../../src/components/aet-cascader.js';

// i18n: local copy, English by default, pt-BR via the `locale` global.
const copy = {
  en: {
    label: 'Part category',
    placeholder: 'Select a category…',
    submenu: 'has submenu',
    empty: 'No options',
    options: [
      { value: 'engine', label: 'Engine', children: [
        { value: 'belts', label: 'Belts', children: [
          { value: 'timing', label: 'Timing belt' },
          { value: 'serpentine', label: 'Serpentine belt' },
        ] },
        { value: 'filters', label: 'Filters' },
        { value: 'plugs', label: 'Spark plugs', disabled: true },
      ] },
      { value: 'brakes', label: 'Brakes', children: [
        { value: 'pads', label: 'Brake pads' },
        { value: 'discs', label: 'Brake discs' },
      ] },
      { value: 'suspension', label: 'Suspension' },
    ],
    changeOnSelect: 'Change on select (emits at every level)',
    disabled: 'Disabled',
    note: 'Columns per level: arrows move, Right enters children, Left goes back, Enter picks, Esc closes. The trigger shows the chosen path.',
  },
  'pt-BR': {
    label: 'Categoria da peça',
    placeholder: 'Selecione uma categoria…',
    submenu: 'tem submenu',
    empty: 'Nenhuma opção',
    options: [
      { value: 'engine', label: 'Motor', children: [
        { value: 'belts', label: 'Correias', children: [
          { value: 'timing', label: 'Correia dentada' },
          { value: 'serpentine', label: 'Correia do alternador' },
        ] },
        { value: 'filters', label: 'Filtros' },
        { value: 'plugs', label: 'Velas', disabled: true },
      ] },
      { value: 'brakes', label: 'Freios', children: [
        { value: 'pads', label: 'Pastilhas' },
        { value: 'discs', label: 'Discos' },
      ] },
      { value: 'suspension', label: 'Suspensão' },
    ],
    changeOnSelect: 'Change on select (emite em cada nível)',
    disabled: 'Desabilitado',
    note: 'Uma coluna por nível: setas movem, → entra nos filhos, ← volta, Enter escolhe, Esc fecha. O trigger mostra o caminho.',
  },
};

const t = (globals) => copy[globals?.locale] ?? copy.en;

const attrs = (c) => `label="${c.label}" name="category"
  placeholder="${c.placeholder}" submenu-label="${c.submenu}"
  empty-label="${c.empty}"`;

export default {
  title: 'Components/Forms/Cascader',
  tags: ['autodocs'],
  parameters: {
    docs: { description: { component: 'Hierarchical selection in columns per level; the trigger shows the chosen path as a breadcrumb. Form-associated.' } },
  },
  render: (args, { globals }) => {
    const c = t(globals);
    return el(
      stack(`<aet-cascader ${attrs(c)}></aet-cascader>` + note(c.note)),
      (root) => {
        const cascader = root.querySelector('aet-cascader');
        cascader.options = c.options;
        cascader.value = ['engine', 'belts', 'timing'];
      },
    );
  },
};

export const Playground = {};

export const States = {
  render: (args, { globals }) => {
    const c = t(globals);
    return el(
      stack(
        section(c.changeOnSelect, `<aet-cascader ${attrs(c)} change-on-select></aet-cascader>`) +
        section(c.disabled, `<aet-cascader ${attrs(c)} disabled value="brakes/pads"></aet-cascader>`),
      ),
      (root) => {
        root.querySelectorAll('aet-cascader').forEach((cascader) => {
          cascader.options = c.options;
        });
      },
    );
  },
};
