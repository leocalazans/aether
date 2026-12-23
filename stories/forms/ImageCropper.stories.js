import { stack, section, note } from '../_helpers.js';

// i18n: local copy, English by default, pt-BR via the `locale` global.
const copy = {
  en: {
    label: 'Profile photo',
    hint: 'Drag the crop area or use the arrow keys, then apply.',
    apply: 'Apply crop',
    reset: 'Reset',
    instructions: 'Arrow keys move the crop area, Shift plus arrow keys resize it, Enter applies.',
    free: 'Free crop (no aspect)',
    wide: 'Wide crop (16/9)',
    empty: 'No image',
    note: 'The applied crop is a PNG data URL in the form value (aet-crop event).',
  },
  'pt-BR': {
    label: 'Foto de perfil',
    hint: 'Arraste a área de recorte ou use as setas, depois aplique.',
    apply: 'Aplicar recorte',
    reset: 'Redefinir',
    instructions: 'Setas movem a área de recorte, Shift + setas redimensiona, Enter aplica.',
    free: 'Recorte livre (sem proporção)',
    wide: 'Recorte largo (16/9)',
    empty: 'Sem imagem',
    note: 'O recorte aplicado é um data URL PNG no valor do formulário (evento aet-crop).',
  },
};

const t = (globals) => copy[globals?.locale] ?? copy.en;

// Sample image as an inline SVG data URL (no external request).
const sample = 'data:image/svg+xml;utf8,' + encodeURIComponent(
  `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="600">
     <rect width="800" height="600" fill="steelblue"/>
     <circle cx="620" cy="140" r="80" fill="gold"/>
     <polygon points="0,600 300,260 520,600" fill="seagreen"/>
     <polygon points="340,600 580,330 800,600" fill="darkgreen"/>
     <rect y="520" width="800" height="80" fill="sienna"/>
   </svg>`);

const cropper = (c, extra = '') => `
  <aet-image-cropper label="${c.label}" name="photo" src="${sample}"
    hint="${c.hint}" apply-label="${c.apply}" reset-label="${c.reset}"
    instructions="${c.instructions}" ${extra}></aet-image-cropper>`;

export default {
  title: 'Components/Forms/ImageCropper',
  tags: ['autodocs'],
  parameters: {
    docs: { description: { component: 'Canvas image cropper: drag/resize by pointer or keyboard, fixed or free aspect, form-associated PNG data URL value.' } },
  },
  render: (args, { globals }) => stack(
    cropper(t(globals), 'aspect="1" required') + note(t(globals).note)),
};

export const Playground = {};

export const States = {
  render: (args, { globals }) => {
    const c = t(globals);
    return stack(
      section(c.free, cropper(c)) +
      section(c.wide, cropper(c, 'aspect="16/9"')) +
      section(c.empty, `
        <aet-image-cropper label="${c.label}" name="photo"
          apply-label="${c.apply}" reset-label="${c.reset}"></aet-image-cropper>`),
    );
  },
};
