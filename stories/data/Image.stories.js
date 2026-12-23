import { stack, section, note } from '../_helpers.js';

// i18n: local copy, English by default, pt-BR via the `locale` global.
const copy = {
  en: {
    ratio: 'Aspect ratio + caption',
    fit: 'Object fit (contain)',
    fallback: 'Error fallback (placeholder and custom slot)',
    alt: 'Workshop bay with a car on the lift',
    caption: 'Bay 2, after the morning inspection.',
    fallbackAlt: 'Photo of the storefront',
    fallbackText: 'Image unavailable',
    note: 'alt is required (empty alt declares a decorative image). Loading is lazy by default with a tokenized skeleton; on error the component tries fallback-src once, then shows the fallback slot or placeholder.',
  },
  'pt-BR': {
    ratio: 'Proporção + legenda',
    fit: 'Object fit (contain)',
    fallback: 'Fallback de erro (placeholder e slot personalizado)',
    alt: 'Box da oficina com um carro no elevador',
    caption: 'Box 2, depois da inspeção da manhã.',
    fallbackAlt: 'Foto da fachada',
    fallbackText: 'Imagem indisponível',
    note: 'alt é obrigatório (alt vazio declara imagem decorativa). O carregamento é lazy por padrão, com skeleton tokenizado; em erro, o componente tenta fallback-src uma vez e depois mostra o slot de fallback ou o placeholder.',
  },
};

const t = (globals) => copy[globals?.locale] ?? copy.en;

export default {
  title: 'Components/Data/Image',
  tags: ['autodocs'],
  parameters: {
    docs: {
      description: {
        component: 'Image with required alt, native lazy loading, skeleton, aspect-ratio/object-fit and tokenized error fallback.',
      },
    },
  },
  argTypes: {
    fit: {
      control: 'select',
      options: ['cover', 'contain', 'fill', 'none', 'scale-down'],
      description: 'object-fit behavior.',
    },
    ratio: { control: 'text', description: 'Aspect ratio, e.g. 16/9.' },
  },
  args: { fit: 'cover', ratio: '16/9' },
  render: ({ fit, ratio }, { globals }) => {
    const c = t(globals);
    return `<div style="max-width:36rem">
      <aet-image src="https://picsum.photos/seed/aether-bay/960/540"
        alt="${c.alt}" ratio="${ratio}" fit="${fit}"></aet-image>
    </div>`;
  },
};

export const Playground = {};

export const States = {
  render: (args, { globals }) => {
    const c = t(globals);
    return stack(
      section(c.ratio, `
        <div style="max-width:36rem">
          <aet-image src="https://picsum.photos/seed/aether-shop/960/540"
            alt="${c.alt}" ratio="16/9">
            <span slot="caption">${c.caption}</span>
          </aet-image>
        </div>`) +
      section(c.fit, `
        <div style="max-width:24rem">
          <aet-image src="https://picsum.photos/seed/aether-part/640/640"
            alt="${c.alt}" ratio="16/9" fit="contain" radius="lg"></aet-image>
        </div>`) +
      section(c.fallback, stack(`
        <div style="max-width:24rem">
          <aet-image src="https://example.invalid/missing.jpg"
            alt="${c.fallbackAlt}" ratio="16/9"></aet-image>
        </div>
        <div style="max-width:24rem">
          <aet-image src="https://example.invalid/missing-2.jpg"
            alt="${c.fallbackAlt}" ratio="16/9">
            <span slot="fallback">${c.fallbackText}</span>
          </aet-image>
        </div>`)) +
      note(c.note),
    );
  },
};
