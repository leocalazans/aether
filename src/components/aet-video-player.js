/**
 * <aet-video-player src="demo.mp4" poster="capa.jpg" label="Product demo"
 *   captions-src="demo.en.vtt" captions-lang="en" captions-label="English"
 *   play-label="Play" pause-label="Pause"></aet-video-player>
 *
 * <video> nativo SEM `controls`: a barra é do AETHER (play/pause, seek com
 * aria-valuetext em tempo, tempo atual/duração, volume + mute, velocidade,
 * legendas via `captions-src`/`captions-lang` com toggle, fullscreen).
 * Teclado com foco no player: espaço/k alterna play, ←/→ busca ±5s,
 * ↑/↓ volume, m mute, f fullscreen (nos sliders/botões internos o
 * comportamento nativo continua valendo, sem duplicar a ação). Emite
 * `aet-play`, `aet-pause`, `aet-ended` e `aet-timeupdate` (throttled,
 * ~4/s) com { currentTime, duration, paused, volume, muted, playbackRate,
 * src }. Rótulos personalizáveis (`play-label`, `pause-label`,
 * `seek-label`, `volume-label`, `mute-label`, `unmute-label`,
 * `fullscreen-label`, `speed-label`, `captions-toggle-label`), padrões EN.
 * `captions` (booleano) liga as legendas já na abertura.
 */
import { AetElement, define, glassSurface } from '../base.js';

const ICONS = {
  play: '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false" fill="currentColor"><path d="M8 5v14l11-7z"/></svg>',
  pause: '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false" fill="currentColor"><path d="M7 5h3.5v14H7zM13.5 5H17v14h-3.5z"/></svg>',
  volume: '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M11 5L6 9H3v6h3l5 4z" fill="currentColor" stroke="none"/><path d="M15.5 9a4.5 4.5 0 0 1 0 6"/><path d="M18 6.5a8 8 0 0 1 0 11"/></svg>',
  muted: '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M11 5L6 9H3v6h3l5 4z" fill="currentColor" stroke="none"/><path d="M16 9l5 6M21 9l-5 6"/></svg>',
  fullscreen: '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/></svg>',
  captions: '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="M7 12h4M13 12h4M7 15.5h7"/></svg>',
};

const RATES = [0.5, 0.75, 1, 1.25, 1.5, 2];

/** Segundos -> "m:ss" (ou "h:mm:ss" a partir de 1h); inválido -> "0:00". */
function formatTime(seconds) {
  if (!Number.isFinite(seconds) || seconds < 0) return '0:00';
  const total = Math.floor(seconds);
  const s = String(total % 60).padStart(2, '0');
  const m = Math.floor(total / 60) % 60;
  const h = Math.floor(total / 3600);
  return h > 0 ? `${h}:${String(m).padStart(2, '0')}:${s}` : `${m}:${s}`;
}

const styles = /* css */ `
  :host { display: block; }
  .player {
    position: relative; overflow: hidden;
    border: var(--aet-border-width) solid var(--aet-color-surface-border);
    border-radius: var(--aet-radius-lg);
    box-shadow: var(--aet-shadow-card);
    background: var(--aet-color-surface-sunken);
  }
  .player:fullscreen {
    display: flex; flex-direction: column; justify-content: center;
    border: 0; border-radius: 0; background: var(--aet-color-bg);
  }
  video {
    display: block; width: 100%;
    aspect-ratio: var(--aet-video-ratio, 16 / 9);
    object-fit: contain; cursor: pointer;
    background: var(--aet-color-surface-sunken);
  }
  .player:fullscreen video { aspect-ratio: auto; height: 100%; }
  .overlay {
    position: absolute; inset: 0; display: grid; place-items: center;
    border: 0; padding: 0; cursor: pointer;
    background: transparent; color: var(--aet-color-on-accent);
  }
  .overlay .disc {
    display: grid; place-items: center;
    width: calc(var(--aet-control-height-lg) * 1.5);
    height: calc(var(--aet-control-height-lg) * 1.5);
    border-radius: var(--aet-radius-pill);
    background: var(--aet-color-accent);
    box-shadow: var(--aet-shadow-md);
    transition: transform var(--aet-duration-fast) var(--aet-ease-spring);
  }
  .overlay:hover .disc { transform: scale(1.06); }
  .overlay svg { width: 55%; height: 55%; }
  .player[data-playing] .overlay { display: none; }
  .controls {
    ${glassSurface('--aet-color-surface-raised',
      '--aet-effect-surface-raised-opacity')}
    position: absolute; left: var(--aet-space-3); right: var(--aet-space-3);
    bottom: var(--aet-space-3);
    display: flex; flex-wrap: wrap; align-items: center;
    gap: var(--aet-space-1) var(--aet-space-2);
    padding: var(--aet-space-2) var(--aet-space-3);
    border: var(--aet-border-width) solid var(--aet-color-surface-border);
    border-radius: var(--aet-radius-md);
    box-shadow: var(--aet-shadow-md);
  }
  .btn {
    display: inline-grid; place-items: center; flex: none;
    width: var(--aet-control-height-md); height: var(--aet-control-height-md);
    padding: 0; border: 0; cursor: pointer;
    border-radius: var(--aet-radius-pill);
    background: transparent; color: var(--aet-color-text);
    transition: background var(--aet-duration-fast) var(--aet-ease-out);
  }
  .btn:hover:not(:disabled) { background: var(--aet-color-state-hover); }
  .btn:active:not(:disabled) { background: var(--aet-color-state-pressed); }
  .btn:disabled { cursor: not-allowed; opacity: var(--aet-opacity-disabled); }
  .btn svg { width: 1.375rem; height: 1.375rem; }
  .btn[aria-pressed="true"] {
    background: var(--aet-color-accent-soft); color: var(--aet-color-accent);
  }
  .btn[hidden] { display: none; }
  .time {
    flex: none; font-size: var(--aet-size-sm);
    font-variant-numeric: tabular-nums; color: var(--aet-color-text-muted);
    white-space: nowrap;
  }
  .time .now { color: var(--aet-color-text); font-weight: var(--aet-weight-medium); }
  input[type="range"] {
    -webkit-appearance: none; appearance: none;
    height: var(--aet-control-height-md); margin: 0;
    background: transparent; cursor: pointer;
  }
  .seek { flex: 1 1 8rem; min-width: 6rem; }
  .volume { flex: 0 1 var(--aet-space-16); min-width: var(--aet-space-8); }
  input[type="range"]::-webkit-slider-runnable-track {
    height: 6px; border-radius: var(--aet-radius-pill);
    background: linear-gradient(to right,
      var(--aet-color-accent) 0, var(--aet-color-accent) var(--_fill, 0%),
      var(--aet-color-border) var(--_fill, 0%), var(--aet-color-border) 100%);
  }
  input[type="range"]::-moz-range-track {
    height: 6px; border-radius: var(--aet-radius-pill);
    background: var(--aet-color-border);
  }
  input[type="range"]::-moz-range-progress {
    height: 6px; border-radius: var(--aet-radius-pill);
    background: var(--aet-color-accent);
  }
  input[type="range"]::-webkit-slider-thumb {
    -webkit-appearance: none; appearance: none;
    width: 1.125rem; height: 1.125rem; margin-top: -6px;
    border-radius: var(--aet-radius-pill);
    background: var(--aet-color-surface-raised);
    border: 2px solid var(--aet-color-accent);
    box-shadow: var(--aet-shadow-sm);
  }
  input[type="range"]::-moz-range-thumb {
    width: 1rem; height: 1rem; border-radius: var(--aet-radius-pill);
    background: var(--aet-color-surface-raised);
    border: 2px solid var(--aet-color-accent); box-shadow: var(--aet-shadow-sm);
  }
  input[type="range"]:disabled { cursor: not-allowed; opacity: var(--aet-opacity-disabled); }
  select.speed {
    flex: none; height: var(--aet-control-height-md);
    padding: 0 var(--aet-space-1); cursor: pointer;
    border: var(--aet-border-width) solid var(--aet-color-border);
    border-radius: var(--aet-radius-sm);
    background: var(--aet-color-input-bg); color: var(--aet-color-text);
    font-size: var(--aet-size-sm); font-variant-numeric: tabular-nums;
  }
  select.speed:disabled { cursor: not-allowed; opacity: var(--aet-opacity-disabled); }
  .sr-only {
    position: absolute; width: 1px; height: 1px; overflow: hidden;
    clip-path: inset(50%); white-space: nowrap;
  }
  @media (forced-colors: active) {
    .player, .controls { border-color: CanvasText; box-shadow: none; }
    input[type="range"]::-webkit-slider-thumb {
      border-color: ButtonText; background: Canvas;
    }
    input[type="range"]::-moz-range-thumb {
      border-color: ButtonText; background: Canvas;
    }
  }
`;

export class AetVideoPlayer extends AetElement {
  static observedAttributes = ['src', 'poster', 'label', 'disabled',
    'captions-src', 'captions-lang', 'captions-label', 'captions',
    'play-label', 'pause-label', 'seek-label', 'volume-label',
    'mute-label', 'unmute-label', 'fullscreen-label', 'speed-label',
    'captions-toggle-label'];

  constructor() {
    super(styles);
    this._lastTimeEmit = 0;
    this._captionsOn = false;
    this._trackKey = null;
  }

  get src() { return this.getAttribute('src') || ''; }
  set src(value) { this.setAttribute('src', value); }
  get poster() { return this.getAttribute('poster') || ''; }
  set poster(value) { this.setAttribute('poster', value); }
  get label() { return this.getAttribute('label') || 'Video player'; }
  set label(value) { this.setAttribute('label', value); }
  get paused() { return this._media?.paused ?? true; }
  get currentTime() { return this._media?.currentTime ?? 0; }
  set currentTime(value) { this._seekTo(Number(value)); }
  get duration() { return this._media?.duration ?? Number.NaN; }
  get volume() { return this._media?.volume ?? 1; }
  set volume(value) { this._setVolume(Number(value)); }
  get muted() { return this._media?.muted ?? false; }
  set muted(value) { this._setMuted(Boolean(value)); }
  get playbackRate() { return this._media?.playbackRate ?? 1; }
  set playbackRate(value) { this._setRate(Number(value)); }

  /** Rótulo personalizável com padrão EN. */
  _text(attr, fallback) { return this.getAttribute(attr) || fallback; }

  render() {
    const options = RATES.map((rate) =>
      `<option value="${rate}">${rate}×</option>`).join('');
    this._appendHtml(`
      <div class="player" part="player" role="group" tabindex="0">
        <video part="video" preload="metadata" playsinline></video>
        <button class="overlay" part="overlay" type="button" tabindex="-1"
          aria-hidden="true"><span class="disc">${ICONS.play}</span></button>
        <div class="controls" part="controls">
          <button class="btn play" part="play-button" type="button"></button>
          <input class="seek" part="seek" type="range" min="0" max="0"
            step="0.1" value="0">
          <span class="time" part="time" aria-hidden="true">
            <span class="now">0:00</span> / <span class="total">0:00</span>
          </span>
          <button class="btn mute" part="mute-button" type="button"></button>
          <input class="volume" part="volume" type="range" min="0" max="1"
            step="0.05" value="1">
          <label class="sr-only speed-label" for="aet-video-speed"></label>
          <select class="speed" part="speed" id="aet-video-speed">${options}</select>
          <button class="btn captions" part="captions-button" type="button"
            aria-pressed="false" hidden>${ICONS.captions}</button>
          <button class="btn fullscreen" part="fullscreen-button"
            type="button">${ICONS.fullscreen}</button>
        </div>
      </div>`);
    this._player = this.$('.player');
    this._media = this.$('video');
    this._playBtn = this.$('.play');
    this._seek = this.$('.seek');
    this._muteBtn = this.$('.mute');
    this._volume = this.$('.volume');
    this._speed = this.$('.speed');
    this._captionsBtn = this.$('.captions');
    this._captionsOn = this.hasAttribute('captions');

    this._playBtn.addEventListener('click', () => this.toggle());
    this.$('.overlay').addEventListener('click', () => this.toggle());
    this._media.addEventListener('click', () => this.toggle());
    this._muteBtn.addEventListener('click', () => this._setMuted(!this.muted));
    this._captionsBtn.addEventListener('click',
      () => this._setCaptions(!this._captionsOn));
    this.$('.fullscreen').addEventListener('click', () => this._fullscreen());
    this._seek.addEventListener('input', () => this._seekTo(Number(this._seek.value)));
    this._volume.addEventListener('input',
      () => this._setVolume(Number(this._volume.value)));
    this._speed.addEventListener('change',
      () => this._setRate(Number(this._speed.value)));
    this._player.addEventListener('keydown', (event) => this._onKeydown(event));

    // _emit com literais: o gerador de manifesto extrai eventos da fonte.
    this._media.addEventListener('play', () => {
      this._refresh(); this._emit('aet-play', this._detail());
    });
    this._media.addEventListener('pause', () => {
      this._refresh(); this._emit('aet-pause', this._detail());
    });
    this._media.addEventListener('ended', () => {
      this._refresh(); this._emit('aet-ended', this._detail());
    });
    for (const type of ['loadedmetadata', 'durationchange', 'volumechange',
      'ratechange']) {
      this._media.addEventListener(type, () => this._refresh());
    }
    this._media.addEventListener('timeupdate', () => {
      this._refresh();
      const now = Date.now();
      if (now - this._lastTimeEmit >= 250) {
        this._lastTimeEmit = now;
        this._emit('aet-timeupdate', this._detail());
      }
    });
  }

  _detail() {
    return {
      currentTime: this.currentTime, duration: this.duration,
      paused: this.paused, volume: this.volume, muted: this.muted,
      playbackRate: this.playbackRate, src: this.src,
    };
  }

  /** play() pode não existir (happy-dom) ou rejeitar (autoplay): nunca quebra. */
  play() {
    try {
      const result = this._media?.play?.();
      if (result?.catch) result.catch(() => {});
    } catch { /* sem API de mídia */ }
  }

  pause() {
    try { this._media?.pause?.(); } catch { /* sem API de mídia */ }
  }

  toggle() { if (this.paused) this.play(); else this.pause(); }

  _seekTo(seconds) {
    if (!this._media || !Number.isFinite(seconds)) return;
    const max = Number.isFinite(this.duration) ? this.duration : seconds;
    try { this._media.currentTime = Math.min(Math.max(0, seconds), max); }
    catch { /* mídia não buscável */ }
    this._refresh();
  }

  _setVolume(value) {
    if (!this._media || !Number.isFinite(value)) return;
    try {
      this._media.volume = Math.min(1, Math.max(0, value));
      if (this._media.volume > 0) this._media.muted = false;
    } catch { /* sem API de mídia */ }
    this._refresh();
  }

  _setMuted(muted) {
    if (!this._media) return;
    try { this._media.muted = muted; } catch { /* sem API de mídia */ }
    this._refresh();
  }

  _setRate(rate) {
    if (!this._media || !Number.isFinite(rate) || rate <= 0) return;
    try { this._media.playbackRate = rate; } catch { /* sem API de mídia */ }
    this._refresh();
  }

  _setCaptions(on) {
    this._captionsOn = on;
    try {
      const tracks = this._media?.textTracks;
      if (tracks?.length) tracks[0].mode = on ? 'showing' : 'hidden';
    } catch { /* sem textTracks */ }
    this._refresh();
  }

  _fullscreen() {
    try {
      if (document.fullscreenElement) document.exitFullscreen?.();
      else this._player?.requestFullscreen?.();
    } catch { /* fullscreen indisponível */ }
  }

  _onKeydown(event) {
    if (this.disabled) return;
    const target = event.target;
    const tag = target?.tagName;
    const key = event.key.toLowerCase();
    // Espaço num botão e setas num slider já agem nativamente: não duplicar.
    if (key === ' ' && tag === 'BUTTON') return;
    if (tag === 'SELECT' && key !== 'escape') return;
    if ((key === ' ' || key === 'k')) {
      event.preventDefault(); this.toggle();
    } else if (key === 'm') {
      this._setMuted(!this.muted);
    } else if (key === 'f') {
      this._fullscreen();
    } else if (tag !== 'INPUT' && key === 'arrowleft') {
      event.preventDefault(); this._seekTo(this.currentTime - 5);
    } else if (tag !== 'INPUT' && key === 'arrowright') {
      event.preventDefault(); this._seekTo(this.currentTime + 5);
    } else if (tag !== 'INPUT' && key === 'arrowup') {
      event.preventDefault(); this._setVolume(this.volume + 0.1);
    } else if (tag !== 'INPUT' && key === 'arrowdown') {
      event.preventDefault(); this._setVolume(this.volume - 0.1);
    }
  }

  _fill(input, ratio) {
    input.style.setProperty('--_fill',
      `${Math.min(100, Math.max(0, ratio * 100))}%`);
  }

  /** Reflete o estado da mídia nos controles (sem remontar nada). */
  _refresh() {
    if (!this._media) return;
    const playing = !this.paused;
    this._player.toggleAttribute('data-playing', playing);
    this._playBtn.innerHTML = playing ? ICONS.pause : ICONS.play;
    this._playBtn.setAttribute('aria-label', playing
      ? this._text('pause-label', 'Pause') : this._text('play-label', 'Play'));

    const duration = Number.isFinite(this.duration) ? this.duration : 0;
    this._seek.max = String(duration);
    if (document.activeElement !== this._seek
      && this.shadowRoot.activeElement !== this._seek) {
      this._seek.value = String(Math.min(this.currentTime, duration || 0));
    }
    this._seek.setAttribute('aria-label', this._text('seek-label', 'Seek'));
    this._seek.setAttribute('aria-valuetext',
      `${formatTime(this.currentTime)} / ${formatTime(duration)}`);
    this._fill(this._seek, duration > 0 ? this.currentTime / duration : 0);
    this.$('.time .now').textContent = formatTime(this.currentTime);
    this.$('.time .total').textContent = formatTime(duration);

    const silent = this.muted || this.volume === 0;
    this._muteBtn.innerHTML = silent ? ICONS.muted : ICONS.volume;
    this._muteBtn.setAttribute('aria-label', silent
      ? this._text('unmute-label', 'Unmute') : this._text('mute-label', 'Mute'));
    this._muteBtn.setAttribute('aria-pressed', String(this.muted));
    this._volume.value = String(silent ? 0 : this.volume);
    this._volume.setAttribute('aria-label', this._text('volume-label', 'Volume'));
    this._volume.setAttribute('aria-valuetext',
      `${Math.round((silent ? 0 : this.volume) * 100)}%`);
    this._fill(this._volume, silent ? 0 : this.volume);

    this.$('.speed-label').textContent = this._text('speed-label', 'Playback speed');
    this._speed.setAttribute('aria-label', this._text('speed-label', 'Playback speed'));
    if (RATES.includes(this.playbackRate)) {
      this._speed.value = String(this.playbackRate);
    }
    this._captionsBtn.setAttribute('aria-label',
      this._text('captions-toggle-label', 'Toggle captions'));
    this._captionsBtn.setAttribute('aria-pressed', String(this._captionsOn));
    this.$('.fullscreen').setAttribute('aria-label',
      this._text('fullscreen-label', 'Fullscreen'));
  }

  sync() {
    if (!this._media) return;
    const media = this._media;
    this._player.setAttribute('aria-label', this.label);
    media.setAttribute('aria-label', this.label);

    const src = this.getAttribute('src');
    if (src && media.getAttribute('src') !== src) media.src = src;
    else if (!src) media.removeAttribute('src');
    const poster = this.getAttribute('poster');
    if (poster) media.poster = poster; else media.removeAttribute('poster');

    // <track> gerado dos atributos; recria só quando a fonte muda.
    const captionsSrc = this.getAttribute('captions-src');
    const trackKey = captionsSrc
      ? [captionsSrc, this.getAttribute('captions-lang') || 'en',
        this.getAttribute('captions-label') || ''].join('|')
      : null;
    if (trackKey !== this._trackKey) {
      this._trackKey = trackKey;
      media.querySelector('track')?.remove();
      if (captionsSrc) {
        const track = document.createElement('track');
        track.kind = 'captions';
        track.src = captionsSrc;
        track.srclang = this.getAttribute('captions-lang') || 'en';
        track.label = this.getAttribute('captions-label')
          || this.getAttribute('captions-lang') || 'Captions';
        media.append(track);
        this._setCaptions(this._captionsOn);
      }
    }
    this._captionsBtn.hidden = !captionsSrc;

    const disabled = this.disabled;
    for (const control of [this._playBtn, this._seek, this._muteBtn,
      this._volume, this._speed, this._captionsBtn, this.$('.fullscreen'),
      this.$('.overlay')]) {
      control.disabled = disabled;
    }
    this._refresh();
  }
}

define('aet-video-player', AetVideoPlayer);
