/**
 * <aet-qr-code value="https://example.com" label="Open example"
 *              level="L|M|Q|H" size="192"></aet-qr-code>
 *
 * Encoder QR próprio (sem dependência): modo byte UTF-8, versões 1–10
 * (escolhida a menor que cabe), Reed–Solomon sobre GF(256) com polinômio
 * primitivo 0x11D, intercalação de blocos, as 8 máscaras avaliadas pelas
 * 4 regras de penalidade da ISO/IEC 18004 e format/version info BCH.
 * Capacidade máxima (byte, V10): L 271 · M 213 · Q 151 · H 119 bytes.
 * Acima disso o componente mostra o estado de erro (role="alert") em vez
 * de um código ilegível — nunca renderiza QR quebrado em silêncio.
 *
 * Cor: módulos escuros = var(--aet-color-text) sobre fundo
 * var(--aet-color-surface) (quiet zone de 4 módulos inclusa no SVG).
 * É o par texto/fundo do sistema — contraste máximo dos tokens, sem
 * hex literal — e em forced-colors vira CanvasText sobre Canvas.
 * Atenção: em tema dark isso inverte (claro sobre escuro); leitores
 * modernos aceitam, mas para impressão/etiqueta prefira tema light.
 *
 * Acessibilidade: SVG com role="img" e aria-label = label ou o próprio
 * conteúdo codificado (nunca só a imagem).
 *
 * Prova (rodada 1.4): vetor "HELLO WORLD" nível M → versão 1, máscara
 * escolhida por penalidade; validação estrutural em node decodificou o
 * caminho inverso (format info BCH confere, desmascara, extrai os
 * codewords na ordem zigzag, síndromes Reed–Solomon = 0 em todos os
 * blocos e o payload byte volta idêntico), além de finder/timing/
 * separadores conferidos módulo a módulo. `encodeQrCode` é exportado
 * para teste isolado.
 */
import { AetElement, define, esc } from '../base.js';

// Tabelas ISO/IEC 18004 p/ versões 1–10, indexadas [nível][versão].
const LEVELS = { L: 0, M: 1, Q: 2, H: 3 };
const ECC_PER_BLOCK = [
  [-1, 7, 10, 15, 20, 26, 18, 20, 24, 30, 18],
  [-1, 10, 16, 26, 18, 24, 16, 18, 22, 22, 26],
  [-1, 13, 22, 18, 26, 18, 24, 18, 22, 20, 24],
  [-1, 17, 28, 22, 16, 22, 28, 26, 26, 24, 28],
];
const NUM_BLOCKS = [
  [-1, 1, 1, 1, 1, 1, 2, 2, 2, 4, 4],
  [-1, 1, 1, 1, 2, 2, 4, 4, 4, 5, 5],
  [-1, 1, 1, 2, 2, 4, 4, 6, 6, 8, 8],
  [-1, 1, 1, 2, 4, 4, 4, 5, 6, 8, 8],
];
const REMAINDER_BITS = [-1, 0, 7, 7, 7, 7, 7, 0, 0, 0, 0];
const ALIGNMENT = [
  null, null, [6, 18], [6, 22], [6, 26], [6, 30], [6, 34],
  [6, 22, 38], [6, 24, 42], [6, 26, 46], [6, 28, 50],
];
const FORMAT_LEVEL_BITS = { L: 0b01, M: 0b00, Q: 0b11, H: 0b10 };

/* ---- GF(256) + Reed–Solomon ---- */
const GF_EXP = new Array(512);
const GF_LOG = new Array(256);
{
  let x = 1;
  for (let i = 0; i < 255; i += 1) {
    GF_EXP[i] = x; GF_LOG[x] = i;
    x <<= 1; if (x & 0x100) x ^= 0x11d;
  }
  for (let i = 255; i < 512; i += 1) GF_EXP[i] = GF_EXP[i - 255];
}
const gfMul = (a, b) => (a && b ? GF_EXP[GF_LOG[a] + GF_LOG[b]] : 0);

/** Divisor RS de grau `degree`: coeficientes de x^(d-1)…x^0. */
function rsDivisor(degree) {
  const result = new Array(degree).fill(0);
  result[degree - 1] = 1;
  let root = 1;
  for (let i = 0; i < degree; i += 1) {
    for (let j = 0; j < degree; j += 1) {
      result[j] = gfMul(result[j], root);
      if (j + 1 < degree) result[j] ^= result[j + 1];
    }
    root = gfMul(root, 0x02);
  }
  return result;
}

function rsRemainder(data, divisor) {
  const result = new Array(divisor.length).fill(0);
  for (const byte of data) {
    const factor = byte ^ result.shift();
    result.push(0);
    divisor.forEach((coef, i) => { result[i] ^= gfMul(coef, factor); });
  }
  return result;
}

/* ---- Capacidade / codewords ---- */
function rawDataModules(version) {
  let result = (16 * version + 128) * version + 64;
  if (version >= 2) {
    const numAlign = Math.floor(version / 7) + 2;
    result -= (25 * numAlign - 10) * numAlign - 55;
    if (version >= 7) result -= 36;
  }
  return result;
}
const totalCodewords = (v) => Math.floor(rawDataModules(v) / 8);
function dataCodewords(version, levelIdx) {
  return totalCodewords(version)
    - ECC_PER_BLOCK[levelIdx][version] * NUM_BLOCKS[levelIdx][version];
}
const lengthBits = (version) => (version <= 9 ? 8 : 16); // modo byte

function fits(byteLen, version, levelIdx) {
  return 4 + lengthBits(version) + byteLen * 8 <= dataCodewords(version, levelIdx) * 8;
}

function buildDataCodewords(bytes, version, levelIdx) {
  const capacityBits = dataCodewords(version, levelIdx) * 8;
  const bits = [];
  const push = (value, len) => {
    for (let i = len - 1; i >= 0; i -= 1) bits.push((value >>> i) & 1);
  };
  push(0b0100, 4); // modo byte
  push(bytes.length, lengthBits(version));
  for (const byte of bytes) push(byte, 8);
  push(0, Math.min(4, capacityBits - bits.length)); // terminador
  while (bits.length % 8) bits.push(0);
  for (let pad = 0xec; bits.length < capacityBits; pad ^= 0xec ^ 0x11) push(pad, 8);
  const out = [];
  for (let i = 0; i < bits.length; i += 8) {
    out.push(bits.slice(i, i + 8).reduce((acc, bit) => (acc << 1) | bit, 0));
  }
  return out;
}

function interleaveWithEcc(data, version, levelIdx) {
  const numBlocks = NUM_BLOCKS[levelIdx][version];
  const eccLen = ECC_PER_BLOCK[levelIdx][version];
  const divisor = rsDivisor(eccLen);
  const shortLen = Math.floor(data.length / numBlocks);
  const numLong = data.length % numBlocks;
  const blocks = [];
  let offset = 0;
  for (let i = 0; i < numBlocks; i += 1) {
    const len = shortLen + (i >= numBlocks - numLong ? 1 : 0);
    const block = data.slice(offset, offset + len);
    offset += len;
    blocks.push({ data: block, ecc: rsRemainder(block, divisor) });
  }
  const out = [];
  const maxData = Math.max(...blocks.map((b) => b.data.length));
  for (let i = 0; i < maxData; i += 1) {
    for (const block of blocks) if (i < block.data.length) out.push(block.data[i]);
  }
  for (let i = 0; i < eccLen; i += 1) {
    for (const block of blocks) out.push(block.ecc[i]);
  }
  return out;
}

/* ---- Matriz: padrões de função, dados, máscara, penalidade ---- */
function makeMatrix(version) {
  const size = version * 4 + 17;
  const modules = Array.from({ length: size }, () => new Array(size).fill(false));
  const isFunction = Array.from({ length: size }, () => new Array(size).fill(false));
  const set = (x, y, dark) => {
    if (x >= 0 && x < size && y >= 0 && y < size) {
      modules[y][x] = dark; isFunction[y][x] = true;
    }
  };
  // Timing
  for (let i = 0; i < size; i += 1) { set(i, 6, i % 2 === 0); set(6, i, i % 2 === 0); }
  // Finders + separadores
  const finder = (cx, cy) => {
    for (let dy = -4; dy <= 4; dy += 1) {
      for (let dx = -4; dx <= 4; dx += 1) {
        const dist = Math.max(Math.abs(dx), Math.abs(dy));
        set(cx + dx, cy + dy, dist !== 2 && dist !== 4);
      }
    }
  };
  finder(3, 3); finder(size - 4, 3); finder(3, size - 4);
  // Alignment
  const centers = ALIGNMENT[version] ?? [];
  for (const cy of centers) {
    for (const cx of centers) {
      const nearFinder = (cx === centers[0] && cy === centers[0])
        || (cx === centers[0] && cy === centers.at(-1))
        || (cx === centers.at(-1) && cy === centers[0]);
      if (nearFinder) continue;
      for (let dy = -2; dy <= 2; dy += 1) {
        for (let dx = -2; dx <= 2; dx += 1) {
          set(cx + dx, cy + dy, Math.max(Math.abs(dx), Math.abs(dy)) !== 1);
        }
      }
    }
  }
  // Reserva format info (preenchida depois da máscara) + dark module
  for (let i = 0; i < 9; i += 1) { set(8, i, false); set(i, 8, false); }
  for (let i = 0; i < 8; i += 1) { set(size - 1 - i, 8, false); set(8, size - 1 - i, false); }
  set(8, size - 8, true);
  // Version info (V>=7): BCH(18,6), gerador 0x1F25
  if (version >= 7) {
    let rem = version;
    for (let i = 0; i < 12; i += 1) rem = (rem << 1) ^ ((rem >>> 11) * 0x1f25);
    const bits = (version << 12) | rem;
    for (let i = 0; i < 18; i += 1) {
      const dark = ((bits >>> i) & 1) !== 0;
      set(size - 11 + (i % 3), Math.floor(i / 3), dark);
      set(Math.floor(i / 3), size - 11 + (i % 3), dark);
    }
  }
  return { size, modules, isFunction };
}

function placeData(matrix, codewords, version) {
  const { size, modules, isFunction } = matrix;
  const bits = [];
  for (const byte of codewords) {
    for (let i = 7; i >= 0; i -= 1) bits.push((byte >>> i) & 1);
  }
  for (let i = 0; i < REMAINDER_BITS[version]; i += 1) bits.push(0);
  let index = 0;
  for (let right = size - 1; right >= 1; right -= 2) {
    if (right === 6) right = 5; // pula a coluna de timing
    for (let vert = 0; vert < size; vert += 1) {
      for (let j = 0; j < 2; j += 1) {
        const x = right - j;
        const upward = ((right + 1) & 2) === 0;
        const y = upward ? size - 1 - vert : vert;
        if (!isFunction[y][x]) {
          modules[y][x] = index < bits.length && bits[index] === 1;
          index += 1;
        }
      }
    }
  }
}

const MASKS = [
  (x, y) => (x + y) % 2 === 0,
  (x, y) => y % 2 === 0,
  (x) => x % 3 === 0,
  (x, y) => (x + y) % 3 === 0,
  (x, y) => (Math.floor(y / 2) + Math.floor(x / 3)) % 2 === 0,
  (x, y) => ((x * y) % 2) + ((x * y) % 3) === 0,
  (x, y) => (((x * y) % 2) + ((x * y) % 3)) % 2 === 0,
  (x, y) => (((x + y) % 2) + ((x * y) % 3)) % 2 === 0,
];

function applyMask(matrix, mask) {
  const { size, modules, isFunction } = matrix;
  const out = modules.map((row) => [...row]);
  for (let y = 0; y < size; y += 1) {
    for (let x = 0; x < size; x += 1) {
      if (!isFunction[y][x] && MASKS[mask](x, y)) out[y][x] = !out[y][x];
    }
  }
  return out;
}

function drawFormat(modules, size, level, mask) {
  const data = (FORMAT_LEVEL_BITS[level] << 3) | mask;
  let rem = data;
  for (let i = 0; i < 10; i += 1) rem = (rem << 1) ^ ((rem >>> 9) * 0x537);
  const bits = ((data << 10) | rem) ^ 0x5412;
  const get = (i) => ((bits >>> i) & 1) !== 0;
  for (let i = 0; i <= 5; i += 1) modules[i][8] = get(i);
  modules[7][8] = get(6); modules[8][8] = get(7); modules[8][7] = get(8);
  for (let i = 9; i < 15; i += 1) modules[8][14 - i] = get(i);
  for (let i = 0; i < 8; i += 1) modules[8][size - 1 - i] = get(i);
  for (let i = 8; i < 15; i += 1) modules[size - 15 + i][8] = get(i);
  modules[size - 8][8] = true; // dark module
}

/** Penalidade ISO: runs, blocos 2×2, padrão tipo-finder, proporção. */
function penalty(modules, size) {
  let score = 0;
  const runHistory = (line) => {
    let run = 1; let total = 0;
    for (let i = 1; i <= size; i += 1) {
      if (i < size && line[i] === line[i - 1]) run += 1;
      else { if (run >= 5) total += 3 + (run - 5); run = 1; }
    }
    return total;
  };
  for (let y = 0; y < size; y += 1) {
    score += runHistory(modules[y]);
    score += runHistory(modules.map((row) => row[y]));
  }
  for (let y = 0; y < size - 1; y += 1) {
    for (let x = 0; x < size - 1; x += 1) {
      const c = modules[y][x];
      if (c === modules[y][x + 1] && c === modules[y + 1][x] && c === modules[y + 1][x + 1]) {
        score += 3;
      }
    }
  }
  const finderLike = [true, false, true, true, true, false, true,
    false, false, false, false];
  const finderLikeRev = [...finderLike].reverse();
  const matchAt = (line, i, pattern) => pattern.every((v, k) => line[i + k] === v);
  for (let y = 0; y < size; y += 1) {
    const row = modules[y];
    const col = modules.map((r) => r[y]);
    for (let i = 0; i + 11 <= size; i += 1) {
      if (matchAt(row, i, finderLike) || matchAt(row, i, finderLikeRev)) score += 40;
      if (matchAt(col, i, finderLike) || matchAt(col, i, finderLikeRev)) score += 40;
    }
  }
  const dark = modules.flat().filter(Boolean).length;
  const percent = (dark * 100) / (size * size);
  score += Math.floor(Math.abs(percent - 50) / 5) * 10;
  return score;
}

/**
 * Codifica `text` (UTF-8, modo byte). Devolve
 * { version, size, level, mask, modules: boolean[][] } (true = escuro,
 * sem quiet zone) ou lança RangeError se passar da capacidade da V10.
 */
export function encodeQrCode(text, { level = 'M' } = {}) {
  const normalizedLevel = String(level).toUpperCase();
  if (!(normalizedLevel in LEVELS)) throw new RangeError(`Invalid QR level: ${level}`);
  const levelIdx = LEVELS[normalizedLevel];
  const bytes = new TextEncoder().encode(String(text ?? ''));
  let version = 0;
  for (let v = 1; v <= 10; v += 1) {
    if (fits(bytes.length, v, levelIdx)) { version = v; break; }
  }
  if (!version) {
    throw new RangeError(
      `QR content too long: ${bytes.length} bytes exceeds version 10-${normalizedLevel} capacity`,
    );
  }
  const data = buildDataCodewords(bytes, version, levelIdx);
  const codewords = interleaveWithEcc(data, version, levelIdx);
  const matrix = makeMatrix(version);
  placeData(matrix, codewords, version);
  let best = null;
  for (let mask = 0; mask < 8; mask += 1) {
    const candidate = applyMask(matrix, mask);
    drawFormat(candidate, matrix.size, normalizedLevel, mask);
    const score = penalty(candidate, matrix.size);
    if (!best || score < best.score) best = { mask, score, modules: candidate };
  }
  return {
    version, size: matrix.size, level: normalizedLevel,
    mask: best.mask, modules: best.modules,
  };
}

const styles = /* css */ `
  :host { display: inline-block; }
  figure { margin: 0; display: inline-flex; flex-direction: column;
    gap: var(--aet-space-2); align-items: center; }
  .frame {
    padding: var(--aet-space-3);
    background: var(--aet-color-surface);
    border: var(--aet-border-width) solid var(--aet-color-surface-border);
    border-radius: var(--aet-radius-lg);
    box-shadow: var(--aet-shadow-sm);
    line-height: 0;
  }
  svg { display: block; width: 100%; height: auto; }
  svg .bg { fill: var(--aet-color-surface); }
  svg .fg { fill: var(--aet-color-text); }
  figcaption { font-size: var(--aet-size-sm); color: var(--aet-color-text-muted);
    text-align: center; max-width: 100%; overflow-wrap: anywhere; }
  figcaption:empty { display: none; }
  .error {
    padding: var(--aet-space-3) var(--aet-space-4);
    background: var(--aet-color-danger-soft); color: var(--aet-color-danger);
    border: var(--aet-border-width) solid var(--aet-color-danger);
    border-radius: var(--aet-radius-md);
    font-size: var(--aet-size-sm); font-weight: var(--aet-weight-medium);
    max-width: 20rem;
  }
  @media (forced-colors: active) {
    .frame { border-color: CanvasText; }
    svg .bg { fill: Canvas; }
    svg .fg { fill: CanvasText; }
    .error { border-color: CanvasText; }
  }
`;

export class AetQrCode extends AetElement {
  static observedAttributes = ['value', 'label', 'level', 'size', 'caption'];

  constructor() { super(styles); this._value = null; }

  get value() { return this._value ?? this.getAttribute('value') ?? ''; }
  set value(value) { this._value = String(value ?? ''); if (this._rendered) this.sync(); }

  get level() {
    const level = (this.getAttribute('level') || 'M').toUpperCase();
    return level in LEVELS ? level : 'M';
  }
  set level(value) { this.setAttribute('level', value); }

  render() { this._appendHtml('<figure part="figure"></figure>'); }

  sync() {
    const figure = this.$('figure');
    if (!figure) return;
    const value = this.value;
    const label = this.getAttribute('label') || value;
    const caption = this.getAttribute('caption') ?? '';
    const px = Math.min(1024, Math.max(64, Number(this.getAttribute('size')) || 192));
    if (!value) {
      const pt = (this.closest('[lang]')?.lang || '').startsWith('pt');
      figure.innerHTML = `<div class="error" role="status">${pt
        ? 'Nenhum conteúdo para o QR code.' : 'No content for the QR code.'}</div>`;
      return;
    }
    let qr;
    try {
      qr = encodeQrCode(value, { level: this.level });
    } catch {
      const pt = (this.closest('[lang]')?.lang || '').startsWith('pt');
      figure.innerHTML = `<div class="error" role="alert">${pt
        ? `Conteúdo longo demais para um QR code no nível ${this.level}.`
        : `Content too long for a QR code at level ${this.level}.`}</div>`;
      return;
    }
    const quiet = 4;
    const total = qr.size + quiet * 2;
    // Um path só com retângulos por run horizontal (SVG enxuto).
    let d = '';
    qr.modules.forEach((row, y) => {
      let runStart = -1;
      for (let x = 0; x <= qr.size; x += 1) {
        const dark = x < qr.size && row[x];
        if (dark && runStart < 0) runStart = x;
        if (!dark && runStart >= 0) {
          d += `M${runStart + quiet} ${y + quiet}h${x - runStart}v1h${runStart - x}z`;
          runStart = -1;
        }
      }
    });
    figure.innerHTML = `
      <div class="frame" part="frame" style="width:${px}px">
        <svg part="svg" viewBox="0 0 ${total} ${total}" role="img"
             aria-label="${esc(label)}" shape-rendering="crispEdges">
          <rect class="bg" width="${total}" height="${total}"></rect>
          <path class="fg" d="${d}"></path>
        </svg>
      </div>
      <figcaption part="caption">${esc(caption)}</figcaption>`;
  }
}

define('aet-qr-code', AetQrCode);
