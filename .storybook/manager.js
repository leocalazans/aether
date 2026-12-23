import { addons } from 'storybook/manager-api';
import { create } from 'storybook/theming/create';

const logo = `data:image/svg+xml;utf8,${encodeURIComponent(`
<svg xmlns="http://www.w3.org/2000/svg" width="220" height="40" viewBox="0 0 220 40">
  <defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
    <stop offset="0" stop-color="#6ee7b7"/><stop offset="1" stop-color="#22d3ee"/>
  </linearGradient></defs>
  <rect x="2" y="6" width="28" height="28" rx="9" fill="none" stroke="url(#g)" stroke-width="2.5"/>
  <path d="M16 12 L23 28 L19.5 28 L16 19 L12.5 28 L9 28 Z" fill="url(#g)"/>
  <text x="40" y="27" font-family="Inter,system-ui,sans-serif" font-size="19" font-weight="700" letter-spacing="3.5" fill="#f2f7f5">AETHER</text>
</svg>`)}`;

/**
 * Sidebar: mostrar TODOS os componentes ao abrir.
 *
 * Causa de "só tem 6 componentes": no Storybook 11 a árvore nasce com
 * apenas as raízes expandidas (useExpanded inicial = roots que não estão
 * em collapsedRoots); os grupos filhos da raiz Components
 * (Actions/Forms/Feedback/Layout/Data/Navigation) nascem recolhidos, então
 * os 83 componentes ficam escondidos atrás de 6 linhas. A API pública
 * `sidebar` (API_SidebarOptions) só tem showRoots/collapsedRoots/filters/
 * renderLabel/renderAriaLabel — não existe opção "expandir tudo".
 *
 * Combinação usada aqui, toda defensiva (código de manager que quebra
 * derruba o Storybook inteiro — lição do isGlass):
 *  1. renderLabel/renderAriaLabel com contagem de componentes derivada do
 *     índice real em runtime (api.resolveStory), nunca hardcoded:
 *     "Components (83)", "Actions (4)", ... Se algo falhar, volta o nome.
 *  2. Auto-expand UMA vez por carregamento emitindo o mesmo evento do
 *     atalho "expand all" do próprio Storybook ('storiesExpandAll'),
 *     logo após o índice chegar (setIndex/setStories), com retries
 *     curtos cobrindo a montagem da sidebar. Depois disso quem manda é o
 *     usuário (recolher/expandir, atalhos) — nada re-expande sozinho.
 *     Efeito colateral conhecido: expandir tudo também abre as stories/
 *     docs de cada componente; é o comportamento do expand-all nativo,
 *     não há API para expandir só até o nível do componente.
 */
function countComponents(item, api) {
  // Conta descendentes type==='component' via hash do índice.
  // visited + teto de profundidade: ciclo ou hash estranho nunca trava.
  let count = 0;
  const visited = new Set();
  const walk = (entry, depth) => {
    if (!entry || depth > 8 || !Array.isArray(entry.children)) return;
    for (const childId of entry.children) {
      if (visited.has(childId)) continue;
      visited.add(childId);
      let child;
      try { child = api.resolveStory(childId); } catch { child = undefined; }
      if (!child) continue;
      if (child.type === 'component') count += 1;
      else walk(child, depth + 1);
    }
  };
  walk(item, 0);
  return count;
}

function sidebarLabel(item, api) {
  try {
    const name = item && typeof item.name === 'string' ? item.name : '';
    if (!name || !api || typeof api.resolveStory !== 'function') return name;
    if (item.type !== 'root' && item.type !== 'group') return name;
    const count = countComponents(item, api);
    return count > 0 ? `${name} (${count})` : name;
  } catch {
    return (item && item.name) || '';
  }
}

const EXPAND_ALL_EVENT = 'storiesExpandAll';
let initialExpandScheduled = false;
let indexExpandScheduled = false;

function scheduleExpand(bus, delays) {
  for (const delay of delays) {
    try {
      const timer = setTimeout(() => {
        try { bus.emit(EXPAND_ALL_EVENT); } catch { /* sidebar segue utilizável */ }
      }, delay);
      // Node (teste): não segurar o processo. Browser: timer é número, no-op.
      if (timer && typeof timer.unref === 'function') timer.unref();
    } catch { /* idem */ }
  }
}

function setupAutoExpand(bus) {
  try {
    if (!bus || typeof bus.emit !== 'function') return;
    // Índice já carregado antes deste código rodar (ex.: HMR): tenta já.
    if (!initialExpandScheduled) {
      initialExpandScheduled = true;
      scheduleExpand(bus, [0, 500]);
    }
    // Caminho normal: expandir quando o índice chega, uma única vez.
    if (typeof bus.on === 'function') {
      const onIndex = () => {
        if (indexExpandScheduled) return;
        indexExpandScheduled = true;
        scheduleExpand(bus, [0, 100, 400]);
      };
      try { bus.on('setIndex', onIndex); } catch { /* defensivo */ }
      try { bus.on('setStories', onIndex); } catch { /* defensivo */ }
    }
  } catch { /* auto-expand é melhoria, nunca pode derrubar o manager */ }
}

// Dois caminhos para o mesmo channel (api.on/emit delegam ao channel);
// os guards acima deduplicam agendamento mesmo se os dois dispararem.
try {
  addons.register('aether/sidebar-expand-all', (api) => setupAutoExpand(api));
} catch { /* defensivo */ }
try {
  if (typeof addons.hasChannel === 'function' && addons.hasChannel()) {
    setupAutoExpand(addons.getChannel());
  } else if (typeof addons.ready === 'function') {
    addons.ready().then((channel) => setupAutoExpand(channel)).catch(() => {});
  }
} catch { /* defensivo */ }

addons.setConfig({
  theme: create({
    base: 'dark',
    brandTitle: 'AETHER — One core. Four design languages.',
    brandUrl: 'https://aether-ten-hazel.vercel.app/',
    brandImage: logo,
    brandTarget: '_self',
    colorPrimary: '#6ee7b7',
    colorSecondary: '#22d3ee',
    appBg: '#070b0e',
    appContentBg: '#0b1116',
    appPreviewBg: '#0b1116',
    appBorderColor: 'rgba(148,197,183,0.16)',
    appBorderRadius: 10,
    fontBase: '"Inter", ui-sans-serif, system-ui, -apple-system, "Segoe UI", sans-serif',
    fontCode: 'ui-monospace, "SF Mono", Menlo, Consolas, monospace',
    textColor: '#e7f0ec',
    textInverseColor: '#06231a',
    textMutedColor: '#8fa8a0',
    barBg: 'rgba(10,16,20,0.92)',
    barTextColor: '#b9cdc6',
    barSelectedColor: '#6ee7b7',
    barHoverColor: '#a7f3d0',
    inputBg: '#101a20',
    inputBorder: 'rgba(148,197,183,0.22)',
    inputTextColor: '#e7f0ec',
    inputBorderRadius: 8,
    buttonBg: '#101a20',
    buttonBorder: 'rgba(148,197,183,0.22)',
    booleanBg: '#101a20',
    booleanSelectedBg: '#134e3a',
  }),
  sidebar: {
    showRoots: true,
    collapsedRoots: [],
    renderLabel: sidebarLabel,
    renderAriaLabel: sidebarLabel,
  },
  toolbar: { title: { hidden: false }, zoom: { hidden: false }, eject: { hidden: true }, copy: { hidden: false }, fullscreen: { hidden: false } },
});
