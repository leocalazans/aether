import { stack, section, note } from '../_helpers.js';

// i18n: local copy, English by default, pt-BR via the `locale` global.
const copy = {
  en: {
    label: 'View from a Blue Moon — trailer',
    captionsLabel: 'English',
    play: 'Play', pause: 'Pause', seek: 'Seek', volume: 'Volume',
    mute: 'Mute', unmute: 'Unmute', fullscreen: 'Fullscreen',
    speed: 'Playback speed', captionsToggle: 'Toggle captions',
    withCaptions: 'With captions',
    disabled: 'Disabled',
    note: 'Native video without controls: AETHER bar with seek, volume, speed, captions and fullscreen. Keyboard: space/k, arrows, m, f.',
  },
  'pt-BR': {
    label: 'View from a Blue Moon — trailer',
    captionsLabel: 'Inglês',
    play: 'Reproduzir', pause: 'Pausar', seek: 'Buscar', volume: 'Volume',
    mute: 'Silenciar', unmute: 'Ativar som', fullscreen: 'Tela cheia',
    speed: 'Velocidade de reprodução', captionsToggle: 'Alternar legendas',
    withCaptions: 'Com legendas',
    disabled: 'Desabilitado',
    note: 'Vídeo nativo sem controls: barra AETHER com busca, volume, velocidade, legendas e tela cheia. Teclado: espaço/k, setas, m, f.',
  },
};

const t = (globals) => copy[globals?.locale] ?? copy.en;

const labels = (c) => `play-label="${c.play}" pause-label="${c.pause}"
  seek-label="${c.seek}" volume-label="${c.volume}" mute-label="${c.mute}"
  unmute-label="${c.unmute}" fullscreen-label="${c.fullscreen}"
  speed-label="${c.speed}" captions-toggle-label="${c.captionsToggle}"`;

export default {
  title: 'Components/Data/VideoPlayer',
  tags: ['autodocs'],
  parameters: {
    docs: { description: { component: 'Native video with custom AETHER controls (no native controls): play/pause, accessible seek, volume/mute, speed, captions toggle, fullscreen, keyboard shortcuts, aet-play/pause/ended/timeupdate events.' } },
  },
  render: (args, { globals }) => {
    const c = t(globals);
    return stack(
      note(c.note) +
      `<aet-video-player
        src="https://cdn.plyr.io/static/demo/View_From_A_Blue_Moon_Trailer-576p.mp4"
        poster="https://cdn.plyr.io/static/demo/View_From_A_Blue_Moon_Trailer-HD.jpg"
        label="${c.label}" ${labels(c)}></aet-video-player>`,
    );
  },
};

export const Playground = {};

export const States = {
  render: (args, { globals }) => {
    const c = t(globals);
    return stack(
      section(c.withCaptions, `<aet-video-player
        src="https://cdn.plyr.io/static/demo/View_From_A_Blue_Moon_Trailer-576p.mp4"
        poster="https://cdn.plyr.io/static/demo/View_From_A_Blue_Moon_Trailer-HD.jpg"
        label="${c.label}" ${labels(c)}
        captions-src="https://cdn.plyr.io/static/demo/View_From_A_Blue_Moon_Trailer-HD.en.vtt"
        captions-lang="en" captions-label="${c.captionsLabel}"
        captions></aet-video-player>`) +
      section(c.disabled, `<aet-video-player
        src="https://cdn.plyr.io/static/demo/View_From_A_Blue_Moon_Trailer-576p.mp4"
        label="${c.label}" ${labels(c)} disabled></aet-video-player>`),
    );
  },
};
