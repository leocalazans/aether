import { stack, section, note } from '../_helpers.js';

// i18n: local copy, English by default, pt-BR via the `locale` global.
const copy = {
  en: {
    label: 'Release notes',
    hint: 'Markdown supported: headings, bold, lists, links, code.',
    placeholder: 'Write in Markdown…',
    write: 'Write',
    preview: 'Preview',
    previewEmpty: 'Nothing to preview yet.',
    tabs: 'Tabs mode',
    editOnly: 'Edit only',
    previewOnly: 'Preview only',
    value: '# Hello&#10;&#10;Some **bold**, *italic* and `code`.&#10;&#10;- one&#10;- two&#10;&#10;> A quote with a [link](https://example.com).',
    note: 'The form value is the raw Markdown; the preview HTML is always sanitized.',
  },
  'pt-BR': {
    label: 'Notas da versão',
    hint: 'Markdown suportado: títulos, negrito, listas, links, código.',
    placeholder: 'Escreva em Markdown…',
    write: 'Escrever',
    preview: 'Pré-visualizar',
    previewEmpty: 'Nada para pré-visualizar ainda.',
    tabs: 'Modo abas',
    editOnly: 'Só edição',
    previewOnly: 'Só pré-visualização',
    value: '# Olá&#10;&#10;Um pouco de **negrito**, *itálico* e `código`.&#10;&#10;- um&#10;- dois&#10;&#10;> Uma citação com [link](https://example.com).',
    note: 'O valor do formulário é o Markdown cru; o HTML da pré-visualização é sempre sanitizado.',
  },
};

const t = (globals) => copy[globals?.locale] ?? copy.en;

const editor = (c, extra = '') => `
  <aet-markdown-editor label="${c.label}" name="notes"
    hint="${c.hint}" placeholder="${c.placeholder}"
    write-label="${c.write}" preview-label="${c.preview}"
    preview-empty-label="${c.previewEmpty}"
    value="${c.value}" ${extra}></aet-markdown-editor>`;

export default {
  title: 'Components/Forms/MarkdownEditor',
  tags: ['autodocs'],
  parameters: {
    docs: { description: { component: 'Markdown editor with accessible toolbar and live sanitized preview: split, tabs, edit-only or preview-only; form-associated raw Markdown value.' } },
  },
  render: (args, { globals }) => stack(
    editor(t(globals), 'mode="split" rows="8" show-counter') + note(t(globals).note)),
};

export const Playground = {};

export const States = {
  render: (args, { globals }) => {
    const c = t(globals);
    return stack(
      section(c.tabs, editor(c, 'mode="tabs"')) +
      section(c.editOnly, editor(c, 'mode="edit"')) +
      section(c.previewOnly, editor(c, 'mode="preview"')),
    );
  },
};
