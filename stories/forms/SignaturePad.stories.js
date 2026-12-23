import { stack, section, note, el } from '../_helpers.js';

// i18n: local copy, English by default, pt-BR via the `locale` global.
const copy = {
  en: {
    label: 'Customer signature — WO-1042 pickup',
    hint: 'Sign inside the area with mouse, touch or pen.',
    placeholder: 'Sign here',
    clear: 'Clear',
    undo: 'Undo',
    signed: 'Signed',
    empty: 'Not signed yet',
    typedLabel: 'Or sign by typing your name',
    typedPlaceholder: 'Full name',
    instructions: 'Draw your signature with mouse, touch or pen. '
      + 'Alternatively, type your name in the field below. '
      + 'Press Control Z to undo the last stroke.',
    required: 'Please sign to release the vehicle.',
    submit: 'Release vehicle',
    resultEmpty: 'Submit to see the PNG data URL that goes in the form.',
    resultSigned: (bytes) => `Form value: PNG data URL, ${bytes} characters. Preview:`,
    resultMissing: 'No signature yet — the form is blocked by required validation.',
    typedTitle: 'Typed alternative',
    typedNote: 'With the typed attribute, customers who cannot draw sign by '
      + 'typing; the name is rendered on the pad and exported as the same PNG. '
      + 'Drawing clears the text and typing clears the strokes.',
    statesTitle: 'Read-only and disabled',
    readonlyLabel: 'Signature on file',
    disabledLabel: 'Signature (unavailable)',
  },
  'pt-BR': {
    label: 'Assinatura do cliente — retirada da OS-1042',
    hint: 'Assine dentro da área com mouse, toque ou caneta.',
    placeholder: 'Assine aqui',
    clear: 'Limpar',
    undo: 'Desfazer',
    signed: 'Assinado',
    empty: 'Sem assinatura',
    typedLabel: 'Ou assine digitando seu nome',
    typedPlaceholder: 'Nome completo',
    instructions: 'Desenhe sua assinatura com mouse, toque ou caneta. '
      + 'Como alternativa, digite seu nome no campo abaixo. '
      + 'Pressione Control Z para desfazer o último traço.',
    required: 'Assine para liberar o veículo.',
    submit: 'Liberar veículo',
    resultEmpty: 'Envie para ver o data URL PNG que vai no formulário.',
    resultSigned: (bytes) => `Valor do form: data URL PNG, ${bytes} caracteres. Prévia:`,
    resultMissing: 'Ainda sem assinatura — o form é barrado pela validação required.',
    typedTitle: 'Alternativa digitada',
    typedNote: 'Com o atributo typed, quem não consegue desenhar assina '
      + 'digitando; o nome é renderizado no pad e exportado como o mesmo PNG. '
      + 'Desenhar limpa o texto e digitar limpa os traços.',
    statesTitle: 'Somente leitura e desabilitado',
    readonlyLabel: 'Assinatura registrada',
    disabledLabel: 'Assinatura (indisponível)',
  },
};

const t = (globals) => copy[globals?.locale] ?? copy.en;

const padAttrs = (c) => `label="${c.label}" name="signature" hint="${c.hint}"
  placeholder="${c.placeholder}" clear-label="${c.clear}" undo-label="${c.undo}"
  signed-label="${c.signed}" empty-label="${c.empty}"
  typed-label="${c.typedLabel}" typed-placeholder="${c.typedPlaceholder}"
  instructions="${c.instructions}" required-label="${c.required}"`;

export default {
  title: 'Components/Forms/SignaturePad',
  tags: ['autodocs'],
  parameters: {
    docs: { description: { component: 'Handwritten signature on canvas (pointer events, pressure, undo stack). Form-associated: value is a PNG data URL, empty when cleared. Optional typed alternative for customers who cannot draw.' } },
  },
  render: (args, { globals }) => {
    const c = t(globals);
    return el(`
      <form style="max-width:36rem;display:flex;flex-direction:column;gap:var(--aet-space-3)">
        <aet-signature-pad ${padAttrs(c)} typed required></aet-signature-pad>
        <div><aet-button type="submit">${c.submit}</aet-button></div>
        <p class="result" style="margin:0;color:var(--aet-color-text-muted);font-size:var(--aet-size-sm)">${c.resultEmpty}</p>
        <img class="preview" alt="" hidden
          style="max-width:100%;border:var(--aet-border-width) solid var(--aet-color-border);border-radius:var(--aet-radius-md)">
      </form>`, (root) => {
      const form = root.querySelector('form');
      const pad = root.querySelector('aet-signature-pad');
      const result = root.querySelector('.result');
      const preview = root.querySelector('.preview');
      form.addEventListener('submit', (event) => {
        event.preventDefault();
        const value = new FormData(form).get('signature');
        if (value) {
          result.textContent = c.resultSigned(String(value).length);
          preview.src = String(value);
          preview.hidden = false;
        } else {
          result.textContent = c.resultMissing;
          preview.hidden = true;
        }
      });
      pad.addEventListener('aet-change', () => { preview.hidden = true; });
    });
  },
};

export const Playground = {};

export const TypedAlternative = {
  render: (args, { globals }) => {
    const c = t(globals);
    return stack(section(c.typedTitle, `
      ${note(c.typedNote)}
      <aet-signature-pad ${padAttrs(c)} typed style="max-width:36rem"></aet-signature-pad>`));
  },
};

export const States = {
  render: (args, { globals }) => {
    const c = t(globals);
    return stack(section(c.statesTitle, `
      <aet-signature-pad ${padAttrs(c)} label="${c.readonlyLabel}" typed readonly
        style="max-width:36rem"></aet-signature-pad>
      <aet-signature-pad ${padAttrs(c)} label="${c.disabledLabel}" disabled
        style="max-width:36rem"></aet-signature-pad>`));
  },
};
