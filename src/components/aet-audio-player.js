/**
 * <aet-audio-player src="episodio.mp3" label="Episode 12" artist="AETHER FM"
 *   artwork-src="capa.jpg" artwork-alt="" play-label="Play"></aet-audio-player>
 *
 * <audio> nativo sem `controls`, num card tokenizado com capa opcional
 * (`artwork-src`; sem capa, ícone) e controles do AETHER: play/pause, seek
 * com aria-valuetext em tempo, tempo atual/duração, volume + mute e
 * velocidade. Teclado com foco no player: espaço/k alterna play, ←/→ busca
 * ±5s, ↑/↓ volume, m mute (nos sliders/botões internos o comportamento
 * nativo continua valendo, sem duplicar a ação). Emite `aet-play`,
 * `aet-pause`, `aet-ended` e `aet-timeupdate` (throttled, ~4/s) com
 * { currentTime, duration, paused, volume, muted, playbackRate, src }.
 * Rótulos personalizáveis (`play-label`, `pause-label`, `seek-label`,
 * `volume-label`, `mute-label`, `unmute-label`, `speed-label`), padrões EN.
 */
import { AetElement, define, glassSurface } from '../base.js';

const ICONS = {
  play: '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false" fill="currentColor"><path d="M8 5v14l11-7z"/></svg>',
  pause: '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false" fill="currentColor"><path d="M7 5h3.5v14H7zM13.5 5H17v14h-3.5z"/></svg>',
  volume: '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M11 5L6 9H3v6h3l5 4z" fill="currentColor" stroke="none"/><path d="M15.5 9a4.5 4.5 0 0 1 0 6"/><path d="M18 6.5a8 8 0 0 1 0 11"/></svg>',
  muted: '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M11 5L6 9H3v6h3l5 4z" fill="currentColor" stroke="none"/><path d="M16 9l5 6M21 9l-5 6"/></svg>',
  music: '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M9 18V6l10-2v11"/><circle cx="6.5" cy="18" r="2.5"/><circle cx="16.5" cy="15" r="2.5"/></svg>',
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
    ${glassSurface()}
    display: flex; flex-direction: column; gap: var(--aet-space-3);
    padding: var(--aet-layout-card-pad-y) var(--aet-layout-card-pad-x);
    border: var(--aet-border-width) solid var(--aet-color-surface-border);
    border-radius: var(--aet-radius-lg);
    box-shadow: var(--aet-shadow-card);
  }
  .head { display: flex; align-items: center; gap: var(--aet-space-3); min-width: 0; }
  .artwork {
    flex: none; display: grid; place-items: center; overflow: hidden;
    width: calc(var(--aet-control-height-lg) * 1.5);
    height: calc(var(--aet-control-height-lg) * 1.5);
    border-radius: var(--aet-radius-md);
    background: var(--aet-color-accent-soft); color: var(--aet-color-accent);
  }
  .artwork img { width: 100%; height: 100%; object-fit: cover; display: block; }
  .artwork img[hidden], .artwork .icon[hidden] { display: none; }
  .artwork .icon { line-height: 0; }
  .artwork .icon svg { width: 1.75rem; height: 1.75rem; }
  .meta { flex: 1; min-width: 0; }
  .title {
    margin: 0; font-family: var(--aet-font-display);
    font-size: var(--aet-size-md); font-weight: var(--aet-weight-semibold);
    line-height: var(--aet-leading-tight);
    overflow: hidden; text-overflow: ellipsis; white-space: nowrap;
  }
  .artist {
    margin: 0; font-size: var(--aet-size-sm);
    color: var(--aet-color-text-muted);
    overflow: hidden; text-overflow: ellipsis; white-space: nowrap;
  }
  .artist:empty { display: none; }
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
  .btn.play {
    width: var(--aet-control-height-lg); height: var(--aet-control-height-lg);
    background: var(--aet-color-accent); color: var(--aet-color-on-accent);
    box-shadow: var(--aet-shadow-sm);
    transition: background var(--aet-duration-fast) var(--aet-ease-out),
      transform var(--aet-duration-fast) var(--aet-ease-spring);
  }
  .btn.play:hover:not(:disabled) { background: var(--aet-color-accent-hover); }
  .btn.play:active:not(:disabled) {
    background: var(--aet-color-accent-active);
    transform: scale(var(--aet-motion-press-scale, 1));
  }
  .seek-row { display: flex; align-items: center; gap: var(--aet-space-2); }
  .time {
    flex: none; font-size: var(--aet-size-sm);
    font-variant-numeric: tabular-nums; color: var(--aet-color-text-muted);
    white-space: nowrap;
  }
  .time.now { color: var(--aet-color-text); font-weight: var(--aet-weight-medium); }
  .row {
    display: flex; flex-wrap: wrap; align-items: center;
    gap: var(--aet-space-1) var(--aet-space-2);
  }
  .spacer { flex: 1; }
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
    .player { border-color: CanvasText; box-shadow: none; }
    input[type="range"]::-webkit-slider-thumb {
      border-color: ButtonText; background: Canvas;
    }
    input[type="range"]::-moz-range-thumb {
      border-color: ButtonText; background: Canvas;
    }
  }
`;

export class AetAudioPlayer extends AetElement {
  static observedAttributes = ['src', 'label', 'artist', 'artwork-src',
    'artwork-alt', 'disabled', 'play-label', 'pause-label', 'seek-label',
    'volume-label', 'mute-label', 'unmute-label', 'speed-label'];

  constructor() {
    super(styles);
    this._lastTimeEmit = 0;
  }

  get src() { return this.getAttribute('src') || ''; }
  set src(value) { this.setAttribute('src', value); }
  get label() { return this.getAttribute('label') || 'Audio'; }
  set label(value) { this.setAttribute('label', value); }
  get artist() { return this.getAttribute('artist') || ''; }
  set artist(value) { this.setAttribute('artist', value); }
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
        <audio part="audio" preload="metadata"></audio>
        <div class="head">
          <span class="artwork" part="artwork">
            <img alt="" hidden>
            <span class="icon">${ICONS.music}</span>
          </span>
          <div class="meta">
            <p class="title" part="title"></p>
            <p class="artist" part="artist"></p>
          </div>
          <button class="btn play" part="play-button" type="button"></button>
        </div>
        <div class="seek-row">
          <span class="time now" part="current-time" aria-hidden="true">0:00</span>
          <input class="seek" part="seek" type="range" min="0" max="0"
            step="0.1" value="0">
          <span class="time total" part="duration" aria-hidden="true">0:00</span>
        </div>
        <div class="row">
          <button class="btn mute" part="mute-button" type="button"></button>
          <input class="volume" part="volume" type="range" min="0" max="1"
            step="0.05" value="1">
          <span class="spacer"></span>
          <label class="sr-only speed-label" for="aet-audio-speed"></label>
          <select class="speed" part="speed" id="aet-audio-speed">${options}</select>
        </div>
      </div>`);
    this._player = this.$('.player');
    this._media = this.$('audio');
    this._playBtn = this.$('.play');
    this._seek = this.$('.seek');
    this._muteBtn = this.$('.mute');
    this._volume = this.$('.volume');
    this._speed = this.$('.speed');

    this._playBtn.addEventListener('click', () => this.toggle());
    this._muteBtn.addEventListener('click', () => this._setMuted(!this.muted));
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
    if (this.shadowRoot.activeElement !== this._seek) {
      this._seek.value = String(Math.min(this.currentTime, duration || 0));
    }
    this._seek.setAttribute('aria-label', this._text('seek-label', 'Seek'));
    this._seek.setAttribute('aria-valuetext',
      `${formatTime(this.currentTime)} / ${formatTime(duration)}`);
    this._fill(this._seek, duration > 0 ? this.currentTime / duration : 0);
    this.$('.time.now').textContent = formatTime(this.currentTime);
    this.$('.time.total').textContent = formatTime(duration);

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
  }

  sync() {
    if (!this._media) return;
    const media = this._media;
    this._player.setAttribute('aria-label',
      this.artist ? `${this.label} — ${this.artist}` : this.label);
    media.setAttribute('aria-label', this.label);
    this.$('.title').textContent = this.label;
    this.$('.artist').textContent = this.artist;

    const src = this.getAttribute('src');
    if (src && media.getAttribute('src') !== src) media.src = src;
    else if (!src) media.removeAttribute('src');

    const artwork = this.getAttribute('artwork-src');
    const img = this.$('.artwork img');
    const icon = this.$('.artwork .icon');
    if (artwork) {
      if (img.getAttribute('src') !== artwork) img.src = artwork;
      img.alt = this.getAttribute('artwork-alt') ?? '';
      img.hidden = false;
      icon.hidden = true;
    } else {
      img.removeAttribute('src');
      img.hidden = true;
      icon.hidden = false;
    }

    const disabled = this.disabled;
    for (const control of [this._playBtn, this._seek, this._muteBtn,
      this._volume, this._speed]) {
      control.disabled = disabled;
    }
    this._refresh();
  }
}

define('aet-audio-player', AetAudioPlayer);
