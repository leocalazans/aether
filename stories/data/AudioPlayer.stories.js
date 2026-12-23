import { stack, section, note } from '../_helpers.js';

// i18n: local copy, English by default, pt-BR via the `locale` global.
const copy = {
  en: {
    label: 'T-Rex roar',
    artist: 'MDN sample audio',
    play: 'Play', pause: 'Pause', seek: 'Seek', volume: 'Volume',
    mute: 'Mute', unmute: 'Unmute', speed: 'Playback speed',
    withArtwork: 'With artwork and artist',
    bare: 'Title only (icon artwork)',
    disabled: 'Disabled',
    note: 'Native audio in a tokenized card: seek, volume/mute and speed. Keyboard: space/k, arrows, m.',
  },
  'pt-BR': {
    label: 'Rugido do T-Rex',
    artist: 'Áudio de exemplo da MDN',
    play: 'Reproduzir', pause: 'Pausar', seek: 'Buscar', volume: 'Volume',
    mute: 'Silenciar', unmute: 'Ativar som', speed: 'Velocidade de reprodução',
    withArtwork: 'Com capa e artista',
    bare: 'Só título (capa em ícone)',
    disabled: 'Desabilitado',
    note: 'Áudio nativo num card tokenizado: busca, volume/mute e velocidade. Teclado: espaço/k, setas, m.',
  },
};

const t = (globals) => copy[globals?.locale] ?? copy.en;

const labels = (c) => `play-label="${c.play}" pause-label="${c.pause}"
  seek-label="${c.seek}" volume-label="${c.volume}" mute-label="${c.mute}"
  unmute-label="${c.unmute}" speed-label="${c.speed}"`;

const SRC = 'https://interactive-examples.mdn.mozilla.net/media/cc0-audio/t-rex-roar.mp3';

export default {
  title: 'Components/Data/AudioPlayer',
  tags: ['autodocs'],
  parameters: {
    docs: { description: { component: 'Native audio in a tokenized card with optional artwork/artist and custom controls: play/pause, accessible seek, volume/mute, speed, keyboard shortcuts, aet-play/pause/ended/timeupdate events.' } },
  },
  render: (args, { globals }) => {
    const c = t(globals);
    return stack(
      note(c.note) +
      `<aet-audio-player src="${SRC}" label="${c.label}" artist="${c.artist}"
        artwork-src="https://picsum.photos/seed/aether-audio/200/200"
        ${labels(c)}></aet-audio-player>`,
    );
  },
};

export const Playground = {};

export const States = {
  render: (args, { globals }) => {
    const c = t(globals);
    return stack(
      section(c.withArtwork, `<aet-audio-player src="${SRC}"
        label="${c.label}" artist="${c.artist}"
        artwork-src="https://picsum.photos/seed/aether-audio/200/200"
        ${labels(c)}></aet-audio-player>`) +
      section(c.bare, `<aet-audio-player src="${SRC}" label="${c.label}"
        ${labels(c)}></aet-audio-player>`) +
      section(c.disabled, `<aet-audio-player src="${SRC}" label="${c.label}"
        artist="${c.artist}" ${labels(c)} disabled></aet-audio-player>`),
    );
  },
};
