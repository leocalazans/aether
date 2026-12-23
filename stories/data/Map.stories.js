import { stack, section, note } from '../_helpers.js';

// i18n: local copy, English by default, pt-BR via the `locale` global.
const copy = {
  en: {
    label: 'Map of São Paulo',
    marker: 'Sé Cathedral',
    open: 'Open in OpenStreetMap',
    empty: 'Map unavailable: invalid coordinates.',
    invalid: 'Invalid coordinates (empty state)',
    ratio: 'Square ratio',
    note: 'OpenStreetMap embed, no API key: an iframe with a marker, not a map engine.',
  },
  'pt-BR': {
    label: 'Mapa de São Paulo',
    marker: 'Catedral da Sé',
    open: 'Abrir no OpenStreetMap',
    empty: 'Mapa indisponível: coordenadas inválidas.',
    invalid: 'Coordenadas inválidas (estado vazio)',
    ratio: 'Proporção quadrada',
    note: 'Embed do OpenStreetMap, sem chave de API: um iframe com marcador, não uma engine de mapa.',
  },
};

const t = (globals) => copy[globals?.locale] ?? copy.en;

export default {
  title: 'Components/Data/Map',
  tags: ['autodocs'],
  parameters: {
    docs: { description: { component: 'OpenStreetMap embed (no API key): lazy iframe with marker, accessible title, open-in-OSM link, empty state for invalid coordinates. An embed, not a map engine.' } },
  },
  render: (args, { globals }) => {
    const c = t(globals);
    return stack(
      note(c.note) +
      `<aet-map lat="-23.5505" lng="-46.6333" zoom="15" label="${c.label}"
        marker-label="${c.marker}" open-label="${c.open}"
        empty-label="${c.empty}"></aet-map>`,
    );
  },
};

export const Playground = {};

export const States = {
  render: (args, { globals }) => {
    const c = t(globals);
    return stack(
      section(c.ratio, `<aet-map lat="-23.5505" lng="-46.6333" zoom="13"
        ratio="1/1" label="${c.label}" marker-label="${c.marker}"
        open-label="${c.open}" empty-label="${c.empty}"></aet-map>`) +
      section(c.invalid, `<aet-map lat="999" lng="abc" label="${c.label}"
        open-label="${c.open}" empty-label="${c.empty}"></aet-map>`),
    );
  },
};
