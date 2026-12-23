import { stack, row, section, note, el } from '../_helpers.js';

// i18n: local copy, English by default, pt-BR via the `locale` global.
const copy = {
  en: {
    label: 'Vehicle photos',
    drop: 'Drag and drop photos here, or',
    browse: 'Browse files',
    remove: 'Remove',
    tooLarge: 'File too large: {name}',
    hint: 'Images up to 5 MB.',
  },
  'pt-BR': {
    label: 'Fotos do veículo',
    drop: 'Arraste as fotos para cá, ou',
    browse: 'Escolher arquivos',
    remove: 'Remover',
    tooLarge: 'Arquivo muito grande: {name}',
    hint: 'Imagens de até 5 MB.',
  },
};

const t = (globals) => copy[globals?.locale] ?? copy.en;

export default {
  title: 'Components/Forms/FileUpload',
  tags: ['autodocs'],
  parameters: {
    docs: { description: { component: 'Drag-and-drop upload with file list and size validation. Form-associated via FormData.' } },
  },
  render: (args, { globals }) => {
    const c = t(globals);
    return `<aet-file-upload label="${c.label}" name="photos" accept="image/*" multiple
        max-size="5242880" hint="${c.hint}" drop-label="${c.drop}"
        browse-label="${c.browse}" remove-label="${c.remove}"
        too-large-label="${c.tooLarge}" style="max-width:32rem"></aet-file-upload>`;
  },
};

export const Playground = {};

export const SingleFile = {
  render: (args, { globals }) => {
    const c = t(globals);
    return stack(`
      <aet-file-upload label="${c.label}" name="photo" accept="image/*"
        drop-label="${c.drop}" browse-label="${c.browse}" remove-label="${c.remove}"
        style="max-width:32rem"></aet-file-upload>`);
  },
};
