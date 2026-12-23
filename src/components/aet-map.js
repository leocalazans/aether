/**
 * <aet-map lat="-23.5505" lng="-46.6333" zoom="13"
 *          label="Map of São Paulo" marker-label="Sé Cathedral"
 *          open-label="Open in OpenStreetMap" ratio="16/9"></aet-map>
 *
 * Mapa embutido do OpenStreetMap, sem chave de API: um <iframe> lazy do
 * export/embed.html com marcador, título acessível e link para abrir no
 * OpenStreetMap. Isto é um *embed*, não uma engine de mapa: sem pan/zoom
 * programático, camadas, geocoding ou marcadores múltiplos — para isso,
 * use uma biblioteca de mapas dedicada e este componente como fallback
 * leve. Coordenadas inválidas (fora de lat -90..90 / lng -180..180 ou
 * não numéricas) mostram um estado vazio acessível com o link, nunca um
 * iframe quebrado. `zoom` é limitado a 0..19 (padrão 15). Rótulos são
 * personalizáveis (`label`, `marker-label`, `open-label`, `empty-label`),
 * com padrões em inglês.
 */
import { AetElement, define, glassSurface } from '../base.js';

const PIN_ICON = '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"'
  + ' fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"'
  + ' stroke-linejoin="round"><path d="M12 21s-7-5.5-7-11a7 7 0 0 1 14 0c0 5.5-7 11-7 11z"/>'
  + '<circle cx="12" cy="10" r="2.5"/></svg>';
const EXTERNAL_ICON = '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"'
  + ' fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"'
  + ' stroke-linejoin="round"><path d="M14 4h6v6"/><path d="M20 4L11 13"/>'
  + '<path d="M19 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1h5"/></svg>';

const styles = /* css */ `
  :host { display: block; }
  figure { margin: 0; }
  .frame {
    ${glassSurface()}
    position: relative; overflow: hidden;
    aspect-ratio: var(--aet-map-ratio, 16 / 9);
    border: var(--aet-border-width) solid var(--aet-color-surface-border);
    border-radius: var(--aet-radius-lg);
    box-shadow: var(--aet-shadow-card);
  }
  iframe {
    display: block; width: 100%; height: 100%; border: 0;
    background: var(--aet-color-surface-sunken);
  }
  iframe[hidden], .empty[hidden] { display: none; }
  .empty {
    position: absolute; inset: 0;
    display: flex; flex-direction: column; align-items: center;
    justify-content: center; gap: var(--aet-space-2);
    padding: var(--aet-space-4); text-align: center;
    color: var(--aet-color-text-muted); font-size: var(--aet-size-sm);
    background: var(--aet-color-surface-sunken);
  }
  .empty .icon { line-height: 0; color: var(--aet-color-border-strong); }
  .empty .icon svg { width: 2rem; height: 2rem; }
  .empty p { margin: 0; max-width: 36ch; }
  figcaption {
    display: flex; flex-wrap: wrap; align-items: baseline;
    justify-content: space-between; gap: var(--aet-space-2) var(--aet-space-4);
    margin-top: var(--aet-space-2);
    font-size: var(--aet-size-sm); color: var(--aet-color-text-muted);
  }
  .caption-text { min-width: 0; }
  .caption-text:empty { display: none; }
  .marker { color: var(--aet-color-text); font-weight: var(--aet-weight-medium); }
  a.open {
    display: inline-flex; align-items: center; gap: var(--aet-space-1);
    color: var(--aet-color-link); font-weight: var(--aet-weight-medium);
    text-decoration: none; white-space: nowrap;
    border-radius: var(--aet-radius-sm);
  }
  a.open:hover { text-decoration: underline; }
  a.open svg { width: 1em; height: 1em; }
  @media (forced-colors: active) {
    .frame { border-color: CanvasText; box-shadow: none; }
  }
`;

const clamp = (value, min, max) => Math.min(max, Math.max(min, value));

export class AetMap extends AetElement {
  static observedAttributes = ['lat', 'lng', 'zoom', 'label', 'marker-label',
    'open-label', 'empty-label', 'ratio'];

  constructor() { super(styles); }

  get lat() { return Number.parseFloat(this.getAttribute('lat')); }
  set lat(value) { this.setAttribute('lat', value); }
  get lng() { return Number.parseFloat(this.getAttribute('lng')); }
  set lng(value) { this.setAttribute('lng', value); }
  get zoom() {
    const zoom = Number.parseInt(this.getAttribute('zoom'), 10);
    return Number.isFinite(zoom) ? clamp(zoom, 0, 19) : 15;
  }
  set zoom(value) { this.setAttribute('zoom', value); }
  get label() { return this.getAttribute('label') || 'Map'; }
  set label(value) { this.setAttribute('label', value); }
  /** Coordenadas utilizáveis pelo embed? */
  get valid() {
    return Number.isFinite(this.lat) && this.lat >= -90 && this.lat <= 90
      && Number.isFinite(this.lng) && this.lng >= -180 && this.lng <= 180;
  }

  render() {
    this._appendHtml(`
      <figure part="figure">
        <div class="frame" part="frame">
          <iframe part="iframe" loading="lazy" title="Map"
            referrerpolicy="no-referrer-when-downgrade"></iframe>
          <div class="empty" part="empty" hidden>
            <span class="icon">${PIN_ICON}</span>
            <p class="empty-text" role="status"></p>
          </div>
        </div>
        <figcaption part="caption">
          <span class="caption-text">
            <span class="marker"></span><span class="caption-label"></span>
          </span>
          <a class="open" part="open-link" target="_blank"
             rel="noopener noreferrer">
            <span class="open-text"></span>${EXTERNAL_ICON}
          </a>
        </figcaption>
      </figure>`);
    this._iframe = this.$('iframe');
    this._empty = this.$('.empty');
    this._link = this.$('a.open');
  }

  _embedUrl() {
    const { lat, lng, zoom } = this;
    // Janela aproximada do nível de zoom: o embed não aceita zoom direto,
    // só bbox — 360/2^zoom graus de longitude reproduz o enquadramento.
    const spanLng = 360 / 2 ** zoom;
    const spanLat = spanLng * 0.6;
    const bbox = [
      clamp(lng - spanLng / 2, -180, 180),
      clamp(lat - spanLat / 2, -85, 85),
      clamp(lng + spanLng / 2, -180, 180),
      clamp(lat + spanLat / 2, -85, 85),
    ].map((n) => n.toFixed(6)).join(',');
    const params = new URLSearchParams({
      bbox, layer: 'mapnik', marker: `${lat},${lng}`,
    });
    return `https://www.openstreetmap.org/export/embed.html?${params}`;
  }

  _openUrl() {
    if (!this.valid) return 'https://www.openstreetmap.org/';
    const { lat, lng, zoom } = this;
    return `https://www.openstreetmap.org/?mlat=${lat}&mlon=${lng}`
      + `#map=${zoom}/${lat}/${lng}`;
  }

  sync() {
    if (!this._iframe) return;
    const label = this.label;
    const markerLabel = this.getAttribute('marker-label') || '';

    const ratio = this.getAttribute('ratio');
    if (ratio && /^\d+(\.\d+)?\s*\/\s*\d+(\.\d+)?$/.test(ratio)) {
      this.$('.frame').style.setProperty('--aet-map-ratio',
        ratio.replace(/\s+/g, ''));
    } else {
      this.$('.frame').style.removeProperty('--aet-map-ratio');
    }

    this._iframe.title = markerLabel ? `${label}: ${markerLabel}` : label;
    this.$('.marker').textContent = markerLabel;
    this.$('.caption-label').textContent = markerLabel ? ` — ${label}` : label;
    this.$('.open-text').textContent =
      this.getAttribute('open-label') || 'Open in OpenStreetMap';
    this._link.href = this._openUrl();

    if (this.valid) {
      const src = this._embedUrl();
      // Só troca o src quando muda de verdade: recarregar o iframe a cada
      // sync perderia o pan/zoom que a pessoa fez dentro do embed.
      if (this._iframe.getAttribute('src') !== src) this._iframe.setAttribute('src', src);
      this._iframe.hidden = false;
      this._empty.hidden = true;
    } else {
      this._iframe.hidden = true;
      this._iframe.removeAttribute('src');
      this._empty.hidden = false;
      this.$('.empty-text').textContent = this.getAttribute('empty-label')
        || 'Map unavailable: invalid coordinates.';
    }
  }
}

define('aet-map', AetMap);
