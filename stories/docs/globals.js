/**
 * Leitura dos globals da toolbar para páginas de docs (MDX).
 *
 * Causa raiz do "seletor travado em Cartoon / dark mode não aplica"
 * (2026-12-23): as páginas de docs rodam no iframe do preview, mas quem
 * mantém o parâmetro `globals` na URL é o manager (janela pai). Ler
 * `window.location` dentro do iframe lê a URL inicial do iframe, que
 * nunca muda quando a toolbar troca modo/tema — a página ficava
 * congelada nos valores iniciais (mode:cartoon, theme:dark) mesmo com a
 * toolbar funcionando. A leitura correta é a URL do pai (mesma origem);
 * a própria URL é só fallback (página aberta fora do Storybook ou pai
 * cross-origin).
 */
const LANGUAGES = ['glass', 'fun', 'mdl', 'minimal'];
const MODES = ['cartoon', 'editorial', 'geometric', 'pop'];
const GLASS_MODES = ['liquid', 'aero'];

export function globalsParam(win) {
  if (!win) return '';
  try {
    if (win.parent && win.parent !== win) {
      // Dentro do iframe: a verdade é a URL do manager. Sem parâmetro
      // lá = globals nos defaults; não cair para a URL velha do iframe.
      return new URLSearchParams(win.parent.location.search).get('globals') || '';
    }
  } catch { /* pai cross-origin: usa a própria URL */ }
  try {
    return new URLSearchParams(win.location.search).get('globals') || '';
  } catch {
    return '';
  }
}

export function readGlobals(win = typeof window !== 'undefined' ? window : undefined) {
  const out = {
    language: 'glass', mode: 'cartoon', glassMode: 'liquid',
    theme: 'dark', locale: 'en', raw: '',
  };
  const raw = globalsParam(win);
  out.raw = raw;
  for (const part of raw.split(';')) {
    const [key, value] = part.split(':');
    if (!value) continue;
    const v = decodeURIComponent(value);
    if (key === 'language' && LANGUAGES.includes(v)) out.language = v;
    if (key === 'mode' && MODES.includes(v)) out.mode = v;
    if (key === 'glassMode' && GLASS_MODES.includes(v)) out.glassMode = v;
    if (key === 'theme' && (v === 'dark' || v === 'light')) out.theme = v;
    if (key === 'locale') out.locale = v === 'pt-BR' ? 'pt-BR' : 'en';
  }
  return out;
}
