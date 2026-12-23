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
    theme: 'dark', density: 'comfortable', locale: 'en', raw: '',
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
    if (key === 'density' && (v === 'comfortable' || v === 'compact')) out.density = v;
    if (key === 'locale') out.locale = v === 'pt-BR' ? 'pt-BR' : 'en';
  }
  return out;
}

/**
 * Sincronização página -> toolbar (bidirecional).
 *
 * Cliques nas abas/chips da Introduction mudavam só o estado local: a
 * toolbar continuava mostrando "Glass / ★ Liquid" com a página em
 * Fun/Aero. O mecanismo limpo existe: o mesmo canal que o
 * `useGlobals()` do preview-api usa por baixo —
 * `channel.emit('updateGlobals', { globals })` — e o manager atualiza
 * estado, URL e rótulos da toolbar. Hooks do preview-api não rodam em
 * MDX, mas o canal fica exposto em
 * `globalThis.__STORYBOOK_ADDONS_CHANNEL__` no iframe do preview.
 * Sem canal (página fora do Storybook), é no-op: a página segue como
 * fonte local, sem prometer sync.
 */
export function pushGlobals(patch, win = typeof window !== 'undefined' ? window : undefined) {
  try {
    const channel = win?.__STORYBOOK_ADDONS_CHANNEL__;
    if (!channel || typeof channel.emit !== 'function') return false;
    channel.emit('updateGlobals', { globals: patch });
    return true;
  } catch {
    return false;
  }
}

/**
 * Fundo das margens do Docs: o .sbdocs/body ficam FORA do escopo dos
 * tokens (que vivem no elemento da página), então em Dark as margens
 * continuavam brancas. Pinta os ancestrais com o --aet-color-bg vigente
 * lido do próprio elemento da página; devolve cleanup que restaura.
 */
export function paintDocsBackground(el) {
  try {
    if (!el || typeof document === 'undefined') return () => {};
    const bg = getComputedStyle(el).getPropertyValue('--aet-color-bg').trim();
    if (!bg) return () => {};
    const targets = [document.body, el.closest?.('.sbdocs'), el.closest?.('.sbdocs-wrapper')]
      .filter(Boolean);
    const prev = targets.map((t) => t.style.backgroundColor);
    for (const t of targets) t.style.backgroundColor = bg;
    return () => targets.forEach((t, i) => { t.style.backgroundColor = prev[i]; });
  } catch {
    return () => {};
  }
}
