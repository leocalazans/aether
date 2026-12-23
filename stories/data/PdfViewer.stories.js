import { stack, section, note } from '../_helpers.js';

// i18n: local copy, English by default, pt-BR via the `locale` global.
const copy = {
  en: {
    locale: 'en',
    label: 'Sample document',
    playground: 'Native browser rendering with open/download actions',
    aspect: 'Aspect ratio (4 / 3)',
    empty: 'Empty (no src)',
    note: 'Rendering is the browser native PDF viewer: page, zoom and search are not controllable by API. The fallback inside the object (message + open/download links) covers browsers that cannot embed PDFs.',
  },
  'pt-BR': {
    locale: 'pt-BR',
    label: 'Documento de exemplo',
    playground: 'Renderização nativa do navegador com ações de abrir/baixar',
    aspect: 'Proporção (4 / 3)',
    empty: 'Vazio (sem src)',
    note: 'A renderização é o visualizador de PDF nativo do navegador: página, zoom e busca não são controláveis por API. O fallback dentro do object (mensagem + links de abrir/baixar) cobre navegadores que não embutem PDF.',
  },
};

const t = (globals) => copy[globals?.locale] ?? copy.en;
const SRC = 'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf';

export default {
  title: 'Components/Data/PdfViewer',
  tags: ['autodocs'],
  parameters: {
    docs: { description: { component: 'Embedded PDF via the browser native viewer (<object type="application/pdf">), with a tokenized toolbar (file name, open/download) and an accessible fallback with the same links. Page/zoom are not API-controllable.' } },
  },
  render: (args, { globals }) => {
    const c = t(globals);
    return stack(
      section(c.playground, `
        <aet-pdf-viewer src="${SRC}" label="${c.label}" locale="${c.locale}" height="32rem"></aet-pdf-viewer>`) +
      note(c.note),
    );
  },
};

export const Playground = {};

export const States = {
  render: (args, { globals }) => {
    const c = t(globals);
    return stack(
      section(c.aspect, `
        <aet-pdf-viewer src="${SRC}" label="${c.label}" locale="${c.locale}" aspect="4 / 3"></aet-pdf-viewer>`) +
      section(c.empty, `
        <aet-pdf-viewer label="${c.label}" locale="${c.locale}"></aet-pdf-viewer>`),
    );
  },
};
