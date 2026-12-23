/*
 * AETHER public component catalog.
 *
 * Source of truth: ../assets/aether/src/manifest.json (copied from
 * src/manifest.json by scripts/build-site.mjs). The catalog is the public
 * map — search, live preview, copyable example, API and guidance.
 * Storybook remains the playground for controls, variants, states and a11y.
 */
import {
  CATEGORY_ORDER,
  escapeHtml,
  filterComponents,
  groupComponents,
  previewMarkup,
  sortComponents,
  storybookDocsId,
} from './catalog-core.js';

const STRINGS = {
  en: {
    skip: 'Skip to components',
    brandAria: 'AETHER — home',
    brandSub: 'design system',
    navAria: 'Primary',
    navLanguages: 'Languages',
    navInstall: 'Install',
    navComponents: 'Components',
    navNative: 'Native',
    navAgents: 'For AI agents',
    navHome: 'Home',
    kicker: '83 Web Components · one contract · four design languages',
    title: 'Components',
    lede: 'Find a component, see it live in Glass, Fun, MDL or Minimal, copy the example and check the API. This catalog is the public map; Storybook is the playground for every variant, state and accessibility check.',
    rolesAria: 'Catalog and Storybook',
    roleCatalogLabel: 'You are here',
    roleCatalogTitle: 'Component catalog',
    roleCatalogBody: 'Search, compare, preview in the four languages, copy code and read the contract.',
    roleStorybookTitle: 'Playground',
    roleStorybookBody: 'Controls, variants, states, docs pages and the accessibility panel for each story.',
    openStorybook: 'Open Storybook →',
    shellAria: 'Component catalog',
    searchLabel: 'Search components',
    searchPlaceholder: 'Button, aet-input, dialog…',
    categoriesAria: 'Categories',
    componentsAria: 'Components',
    previewAxesAria: 'Preview axes',
    axisLanguage: 'Language',
    axisGlassMode: 'Glass mode',
    axisFunMode: 'Fun mode',
    axisTheme: 'Theme',
    axisDensity: 'Density',
    themeDark: 'Dark',
    themeLight: 'Light',
    densityComfortable: 'Comfortable',
    densityCompact: 'Compact',
    loading: 'Loading the component manifest…',
    footerTagline: 'one core, four design languages.',
    footerNavAria: 'Footer',
    footerLegal: 'MIT © 2026 Leonardo Calazans. This catalog reads the same manifest as the MCP server, llms.txt and the AETHER skill.',
    docTitle: 'Components — AETHER design system',
    docDescription: 'Browse all 83 AETHER Web Components with live previews in Glass, Fun, MDL and Minimal, copyable examples, API references and links to Storybook.',
    allComponents: 'All components',
    all: 'All',
    resultOne: '1 component',
    resultMany: '{count} components',
    overviewTitle: 'All components',
    overviewBody: 'Every component below is a real aet-* Web Component. Open one to preview it in the four languages, copy the example and inspect attributes, events, slots and guidance.',
    categoryBody: 'Open a component to preview it live, copy the example and inspect the full contract.',
    searchBody: 'Results for “{query}”. Search matches names, tags, descriptions, attributes and events.',
    openComponent: 'Open component →',
    noResultsTitle: 'No components found',
    noResultsBody: 'Try a shorter search, a tag such as aet-button, or clear the category filter.',
    clearFilters: 'Clear search and filters',
    backAll: '← All components',
    preview: 'Preview',
    previewBody: 'The same markup, re-dressed by the preview axes above. Interact with it — events emitted by the component appear below the stage.',
    example: 'Example',
    copy: 'Copy',
    copied: 'Copied',
    copiedStatus: 'Example copied to clipboard.',
    copyFailed: 'Copy failed. Select the code and copy it manually.',
    storybookDocs: 'Open in Storybook',
    api: 'API',
    attributes: 'Attributes',
    properties: 'Properties',
    methods: 'Methods',
    events: 'Events',
    slots: 'Slots',
    childElement: 'Child element',
    variants: 'Variants',
    guidance: 'Guidance',
    do: 'Do',
    dont: "Don't",
    related: 'Related components',
    previous: 'Previous',
    next: 'Next',
    name: 'Name',
    type: 'Type',
    valuesDefault: 'Values / default',
    description: 'Description',
    defaultValue: 'default',
    noAttributes: 'This component has no documented attributes.',
    noEvents: 'This component has no documented custom events.',
    noSlots: 'This component has no documented slots.',
    manifestNote: 'Generated from src/manifest.json — the same source used by llms.txt, the MCP server and the AETHER skill.',
    manifestEnglishNote: '',
    loadErrorTitle: 'The catalog could not load the manifest.',
    loadErrorBody: 'The component contract is still available in Storybook and llms-full.txt.',
    openPreview: 'Open preview',
    showToast: 'Show toast',
    startTour: 'Start tour',
    mediaNote: 'The catalog omits the example media file, so this preview shows the component without a source. The code below keeps the required src.',
    previewLinkDisabled: 'Preview links are disabled so the catalog does not navigate away.',
    eventLabel: 'Last event',
    categories: {
      actions: 'Actions',
      forms: 'Forms',
      feedback: 'Feedback',
      navigation: 'Navigation',
      data: 'Data',
      layout: 'Layout',
    },
  },
  'pt-BR': {
    skip: 'Pular para os componentes',
    brandAria: 'AETHER — início',
    brandSub: 'design system',
    navAria: 'Navegação principal',
    navLanguages: 'Linguagens',
    navInstall: 'Instalação',
    navComponents: 'Componentes',
    navNative: 'Nativo',
    navAgents: 'Para agentes de IA',
    navHome: 'Início',
    kicker: '83 Web Components · um contrato · quatro linguagens de design',
    title: 'Componentes',
    lede: 'Encontre um componente, veja ele vivo em Glass, Fun, MDL ou Minimal, copie o exemplo e confira a API. Este catálogo é o mapa público; o Storybook é o playground de variantes, estados e acessibilidade.',
    rolesAria: 'Catálogo e Storybook',
    roleCatalogLabel: 'Você está aqui',
    roleCatalogTitle: 'Catálogo de componentes',
    roleCatalogBody: 'Busque, compare, veja nas quatro linguagens, copie o código e leia o contrato.',
    roleStorybookTitle: 'Playground',
    roleStorybookBody: 'Controles, variantes, estados, páginas de documentação e painel de acessibilidade em cada story.',
    openStorybook: 'Abrir Storybook →',
    shellAria: 'Catálogo de componentes',
    searchLabel: 'Buscar componentes',
    searchPlaceholder: 'Button, aet-input, dialog…',
    categoriesAria: 'Categorias',
    componentsAria: 'Componentes',
    previewAxesAria: 'Eixos do preview',
    axisLanguage: 'Linguagem',
    axisGlassMode: 'Modo do Glass',
    axisFunMode: 'Modo do Fun',
    axisTheme: 'Tema',
    axisDensity: 'Densidade',
    themeDark: 'Escuro',
    themeLight: 'Claro',
    densityComfortable: 'Confortável',
    densityCompact: 'Compacta',
    loading: 'Carregando o manifesto de componentes…',
    footerTagline: 'um core, quatro linguagens de design.',
    footerNavAria: 'Rodapé',
    footerLegal: 'MIT © 2026 Leonardo Calazans. Este catálogo lê o mesmo manifesto do servidor MCP, do llms.txt e da skill AETHER.',
    docTitle: 'Componentes — AETHER design system',
    docDescription: 'Explore os 83 Web Components do AETHER com previews vivos em Glass, Fun, MDL e Minimal, exemplos copiáveis, referência de API e links para o Storybook.',
    allComponents: 'Todos os componentes',
    all: 'Todos',
    resultOne: '1 componente',
    resultMany: '{count} componentes',
    overviewTitle: 'Todos os componentes',
    overviewBody: 'Cada componente abaixo é um Web Component aet-* real. Abra um para ver nas quatro linguagens, copiar o exemplo e inspecionar atributos, eventos, slots e orientações.',
    categoryBody: 'Abra um componente para ver o preview vivo, copiar o exemplo e inspecionar o contrato completo.',
    searchBody: 'Resultados para “{query}”. A busca considera nomes, tags, descrições, atributos e eventos.',
    openComponent: 'Abrir componente →',
    noResultsTitle: 'Nenhum componente encontrado',
    noResultsBody: 'Tente uma busca mais curta, uma tag como aet-button ou limpe o filtro de categoria.',
    clearFilters: 'Limpar busca e filtros',
    backAll: '← Todos os componentes',
    preview: 'Preview',
    previewBody: 'O mesmo markup, re-vestido pelos eixos acima. Interaja com ele — os eventos emitidos pelo componente aparecem abaixo do palco.',
    example: 'Exemplo',
    copy: 'Copiar',
    copied: 'Copiado',
    copiedStatus: 'Exemplo copiado para a área de transferência.',
    copyFailed: 'Não foi possível copiar. Selecione o código e copie manualmente.',
    storybookDocs: 'Abrir no Storybook',
    api: 'API',
    attributes: 'Atributos',
    properties: 'Propriedades',
    methods: 'Métodos',
    events: 'Eventos',
    slots: 'Slots',
    childElement: 'Elemento filho',
    variants: 'Variantes',
    guidance: 'Orientações',
    do: 'Faça',
    dont: 'Não faça',
    related: 'Componentes relacionados',
    previous: 'Anterior',
    next: 'Próximo',
    name: 'Nome',
    type: 'Tipo',
    valuesDefault: 'Valores / padrão',
    description: 'Descrição',
    defaultValue: 'padrão',
    noAttributes: 'Este componente não tem atributos documentados.',
    noEvents: 'Este componente não tem eventos customizados documentados.',
    noSlots: 'Este componente não tem slots documentados.',
    manifestNote: 'Gerado a partir de src/manifest.json — a mesma fonte do llms.txt, do servidor MCP e da skill AETHER.',
    manifestEnglishNote: 'Descrição, exemplo e orientações vêm do manifesto em inglês; as stories em pt-BR ficam no Storybook.',
    loadErrorTitle: 'O catálogo não conseguiu carregar o manifesto.',
    loadErrorBody: 'O contrato dos componentes continua disponível no Storybook e no llms-full.txt.',
    openPreview: 'Abrir preview',
    showToast: 'Mostrar toast',
    startTour: 'Iniciar tour',
    mediaNote: 'O catálogo omite o arquivo de mídia do exemplo, então este preview mostra o componente sem fonte. O código abaixo mantém o src necessário.',
    previewLinkDisabled: 'Links do preview ficam desativados para o catálogo não navegar para fora.',
    eventLabel: 'Último evento',
    categories: {
      actions: 'Ações',
      forms: 'Formulários',
      feedback: 'Feedback',
      navigation: 'Navegação',
      data: 'Dados',
      layout: 'Layout',
    },
  },
};

const LOCALE_KEY = 'aether-locale';
const AXES_KEY = 'aether-demo-axes';
const VALID_AXES = {
  language: ['glass', 'fun', 'mdl', 'minimal'],
  mode: ['cartoon', 'editorial', 'geometric', 'pop'],
  glassMode: ['liquid', 'aero'],
  theme: ['dark', 'light'],
  density: ['comfortable', 'compact'],
};

const content = document.getElementById('catalog-content');
const categoryNav = document.getElementById('category-nav');
const componentNav = document.getElementById('component-nav');
const searchInput = document.getElementById('component-search');
const resultCount = document.getElementById('result-count');
const status = document.getElementById('catalog-status');
const glassModeGroup = document.getElementById('glass-mode-group');
const funModeGroup = document.getElementById('fun-mode-group');

let locale = 'en';
let components = [];
let query = '';
let category = 'all';
let selectedTag = selectedTagFromHash();
let initialRender = true;

const axes = {
  language: 'glass',
  mode: 'cartoon',
  glassMode: 'liquid',
  theme: 'dark',
  density: 'comfortable',
};

try {
  const savedLocale = localStorage.getItem(LOCALE_KEY);
  if (savedLocale === 'pt-BR' || savedLocale === 'en') locale = savedLocale;
  const savedAxes = JSON.parse(localStorage.getItem(AXES_KEY) || 'null');
  if (savedAxes && typeof savedAxes === 'object') {
    for (const [key, values] of Object.entries(VALID_AXES)) {
      if (values.includes(savedAxes[key])) axes[key] = savedAxes[key];
    }
  }
} catch {
  /* Storage can be unavailable; defaults remain valid. */
}

function t(key, replacements = {}) {
  let value = STRINGS[locale]?.[key] ?? STRINGS.en[key] ?? key;
  for (const [name, replacement] of Object.entries(replacements)) {
    value = value.replace(`{${name}}`, String(replacement));
  }
  return value;
}

function categoryLabel(value) {
  return STRINGS[locale]?.categories?.[value] ?? STRINGS.en.categories[value] ?? value;
}

function selectedTagFromHash() {
  const hash = decodeURIComponent(window.location.hash.replace(/^#/, ''));
  return hash.startsWith('aet-') ? hash : null;
}

function filteredComponents() {
  return filterComponents(components, { query, category });
}

function selectedComponent() {
  return components.find((component) => component.tag === selectedTag) ?? null;
}

function applyLocale(nextLocale) {
  locale = nextLocale === 'pt-BR' ? 'pt-BR' : 'en';
  document.documentElement.lang = locale;
  document.title = t('docTitle');
  document.querySelector('meta[name="description"]')?.setAttribute('content', t('docDescription'));

  for (const element of document.querySelectorAll('[data-i18n]')) {
    element.textContent = t(element.dataset.i18n);
  }
  for (const element of document.querySelectorAll('[data-i18n-aria]')) {
    element.setAttribute('aria-label', t(element.dataset.i18nAria));
  }
  for (const element of document.querySelectorAll('[data-i18n-placeholder]')) {
    element.setAttribute('placeholder', t(element.dataset.i18nPlaceholder));
  }
  for (const button of document.querySelectorAll('[data-locale]')) {
    button.setAttribute('aria-pressed', String(button.dataset.locale === locale));
  }

  try { localStorage.setItem(LOCALE_KEY, locale); } catch { /* private mode */ }
  if (components.length > 0) renderAll();
}

function applyAxes() {
  const groups = [
    ['data-axis-language', axes.language],
    ['data-axis-glass-mode', axes.glassMode],
    ['data-axis-fun-mode', axes.mode],
    ['data-axis-theme', axes.theme],
    ['data-axis-density', axes.density],
  ];
  for (const [attribute, value] of groups) {
    for (const button of document.querySelectorAll(`[${attribute}]`)) {
      button.setAttribute('aria-pressed', String(button.getAttribute(attribute) === value));
    }
  }
  if (glassModeGroup) glassModeGroup.hidden = axes.language !== 'glass';
  if (funModeGroup) funModeGroup.hidden = axes.language !== 'fun';

  const stage = document.querySelector('.preview-stage');
  if (stage) {
    stage.dataset.stage = axes.language;
    stage.setAttribute('data-aether-language', axes.language);
    stage.setAttribute('data-aether-theme', axes.theme);
    stage.setAttribute('data-aether-density', axes.density);
    if (axes.language === 'fun') stage.setAttribute('data-aether-mode', axes.mode);
    else if (axes.language === 'glass') stage.setAttribute('data-aether-mode', axes.glassMode);
    else stage.removeAttribute('data-aether-mode');
  }

  try { localStorage.setItem(AXES_KEY, JSON.stringify(axes)); } catch { /* private mode */ }
}

function renderCategoryNav() {
  const counts = new Map(CATEGORY_ORDER.map((value) => [
    value,
    components.filter((component) => component.category === value).length,
  ]));
  const buttons = [
    { value: 'all', label: t('all'), count: components.length },
    ...CATEGORY_ORDER.map((value) => ({
      value,
      label: categoryLabel(value),
      count: counts.get(value) ?? 0,
    })),
  ];

  categoryNav.innerHTML = buttons.map((button) => `
    <button type="button" class="category-button" data-category="${escapeHtml(button.value)}"
            aria-pressed="${String(category === button.value)}">
      <span>${escapeHtml(button.label)}</span>
      <span class="category-count">${button.count}</span>
    </button>
  `).join('');
}

function renderComponentNav() {
  const groups = groupComponents(filteredComponents());
  componentNav.innerHTML = groups.map((group) => `
    <div class="component-nav-group">
      <h2>${escapeHtml(categoryLabel(group.category))}</h2>
      <ul>
        ${group.components.map((component) => `
          <li>
            <a href="#${escapeHtml(component.tag)}" ${component.tag === selectedTag ? 'aria-current="page"' : ''}>
              <span>${escapeHtml(component.name)}</span>
              <code>${escapeHtml(component.tag)}</code>
            </a>
          </li>
        `).join('')}
      </ul>
    </div>
  `).join('');
}

function renderResultCount() {
  const count = filteredComponents().length;
  resultCount.textContent = count === 1 ? t('resultOne') : t('resultMany', { count });
}

function componentCard(component) {
  return `
    <a class="component-card" href="#${escapeHtml(component.tag)}">
      <span class="component-card-top">
        <span class="component-tag">&lt;${escapeHtml(component.tag)}&gt;</span>
        <span class="category-pill">${escapeHtml(categoryLabel(component.category))}</span>
      </span>
      <h4>${escapeHtml(component.name)}</h4>
      <p>${escapeHtml(component.description)}</p>
      <span class="card-open">${escapeHtml(t('openComponent'))}</span>
    </a>
  `;
}

function renderOverview() {
  const filtered = filteredComponents();
  const title = query
    ? t('searchBody', { query })
    : category === 'all'
      ? t('overviewBody')
      : t('categoryBody');
  const heading = category === 'all' ? t('overviewTitle') : categoryLabel(category);

  if (filtered.length === 0) {
    content.innerHTML = `
      <div class="empty-results">
        <h2 tabindex="-1" data-catalog-heading>${escapeHtml(t('noResultsTitle'))}</h2>
        <p>${escapeHtml(t('noResultsBody'))}</p>
        <button type="button" class="btn btn-primary" data-clear-filters>${escapeHtml(t('clearFilters'))}</button>
      </div>
    `;
    return;
  }

  content.innerHTML = `
    <div class="overview-heading">
      <div>
        <h2 tabindex="-1" data-catalog-heading>${escapeHtml(heading)}</h2>
        <p>${escapeHtml(title)}</p>
      </div>
      <p class="overview-meta">${filtered.length} / ${components.length}</p>
    </div>
    ${groupComponents(filtered).map((group) => `
      <section class="catalog-category" aria-labelledby="category-${escapeHtml(group.category)}">
        <h3 id="category-${escapeHtml(group.category)}">
          ${escapeHtml(categoryLabel(group.category))}
          <span>${group.components.length}</span>
        </h3>
        <div class="component-grid">
          ${group.components.map(componentCard).join('')}
        </div>
      </section>
    `).join('')}
  `;
}

function valuesAndDefault(item) {
  const parts = [];
  if (Array.isArray(item.values) && item.values.length > 0) {
    parts.push(item.values.map((value) => `<code>${escapeHtml(value)}</code>`).join(' · '));
  }
  if (item.default !== undefined) {
    parts.push(`${escapeHtml(t('defaultValue'))}: <code>${escapeHtml(item.default)}</code>`);
  }
  return parts.join('<br>') || '—';
}

function apiTable(items, emptyText, columns) {
  if (!Array.isArray(items) || items.length === 0) {
    return `<p>${escapeHtml(emptyText)}</p>`;
  }
  return `
    <div class="api-table-wrap">
      <table class="api-table">
        <thead><tr>${columns.map((column) => `<th scope="col">${escapeHtml(column.label)}</th>`).join('')}</tr></thead>
        <tbody>
          ${items.map((item) => `
            <tr>${columns.map((column) => `<td>${column.render(item)}</td>`).join('')}</tr>
          `).join('')}
        </tbody>
      </table>
    </div>
  `;
}

function chipSection(title, values) {
  if (!Array.isArray(values) || values.length === 0) return '';
  return `
    <section class="detail-section">
      <h2>${escapeHtml(title)}</h2>
      <ul class="chip-list">${values.map((value) => `<li>${escapeHtml(value)}</li>`).join('')}</ul>
    </section>
  `;
}

function variantsSection(component) {
  const entries = Object.entries(component.variants ?? {});
  if (entries.length === 0) return '';
  return `
    <section class="detail-section">
      <h2>${escapeHtml(t('variants'))}</h2>
      <div class="variant-groups">
        ${entries.map(([name, values]) => `
          <div class="variant-group">
            <h3><code>${escapeHtml(name)}</code></h3>
            <ul class="chip-list">${values.map((value) => `<li>${escapeHtml(value)}</li>`).join('')}</ul>
          </div>
        `).join('')}
      </div>
    </section>
  `;
}

function guidanceSection(component) {
  const doItems = component.do ?? [];
  const dontItems = component.dont ?? [];
  if (doItems.length === 0 && dontItems.length === 0) return '';
  return `
    <section class="detail-section">
      <h2>${escapeHtml(t('guidance'))}</h2>
      <div class="guidance-grid">
        <article class="guidance-card do">
          <h3>${escapeHtml(t('do'))}</h3>
          <ul>${doItems.map((item) => `<li>${escapeHtml(item)}</li>`).join('')}</ul>
        </article>
        <article class="guidance-card dont">
          <h3>${escapeHtml(t('dont'))}</h3>
          <ul>${dontItems.map((item) => `<li>${escapeHtml(item)}</li>`).join('')}</ul>
        </article>
      </div>
    </section>
  `;
}

function childElementSection(component) {
  const child = component.childElement;
  if (!child) return '';
  return `
    <section class="detail-section">
      <h2>${escapeHtml(t('childElement'))}</h2>
      <div class="guidance-card">
        <h3><code>&lt;${escapeHtml(child.tag)}&gt;</code></h3>
        <p>${escapeHtml(child.description ?? '')}</p>
        ${Array.isArray(child.attributes) && child.attributes.length > 0 ? `
          <ul class="chip-list">${child.attributes.map((attribute) => `<li>${escapeHtml(attribute)}</li>`).join('')}</ul>
        ` : ''}
      </div>
    </section>
  `;
}

function previewTrigger(component) {
  if (component.tag === 'aet-toast') {
    return `<button type="button" class="preview-trigger" data-preview-action="toast">${escapeHtml(t('showToast'))}</button>`;
  }
  if (component.tag === 'aet-tour') {
    return `<button type="button" class="preview-trigger" data-preview-action="tour">${escapeHtml(t('startTour'))}</button>`;
  }
  if (['aet-dialog', 'aet-drawer', 'aet-command-palette'].includes(component.tag)) {
    return `<button type="button" class="preview-trigger" data-preview-action="show">${escapeHtml(t('openPreview'))}</button>`;
  }
  return '';
}

function renderDetail(component) {
  const sorted = sortComponents(components);
  const index = sorted.findIndex((item) => item.tag === component.tag);
  const previous = sorted[index - 1];
  const next = sorted[index + 1];
  const related = sorted
    .filter((item) => item.category === component.category && item.tag !== component.tag)
    .slice(0, 6);
  const storybookUrl = `../storybook/?path=/docs/${storybookDocsId(component)}`;
  const markup = previewMarkup(component.example);
  const isToast = component.tag === 'aet-toast';

  content.innerHTML = `
    <a class="back-link" href="#all">${escapeHtml(t('backAll'))}</a>
    <div class="detail-heading">
      <div>
        <p class="detail-kicker">
          <span class="component-tag">&lt;${escapeHtml(component.tag)}&gt;</span>
          <span class="category-pill">${escapeHtml(categoryLabel(component.category))}</span>
        </p>
        <h2 class="detail-title" tabindex="-1" data-catalog-heading>${escapeHtml(component.name)}</h2>
        <p class="detail-description">${escapeHtml(component.description)}</p>
        ${t('manifestEnglishNote') ? `<p class="manifest-note">${escapeHtml(t('manifestEnglishNote'))}</p>` : ''}
      </div>
      <div class="detail-actions">
        <a class="btn btn-primary" href="${escapeHtml(storybookUrl)}">${escapeHtml(t('storybookDocs'))}</a>
        <button type="button" class="btn btn-ghost" data-copy-example>${escapeHtml(t('copy'))} ${escapeHtml(t('example'))}</button>
      </div>
    </div>

    <section class="detail-section" aria-labelledby="preview-title">
      <h2 id="preview-title">${escapeHtml(t('preview'))}</h2>
      <p>${escapeHtml(t('previewBody'))}</p>
      <div class="preview-stage" data-stage="${escapeHtml(axes.language)}">
        <div class="preview-surface">
          ${previewTrigger(component) ? `<div class="preview-trigger-row">${previewTrigger(component)}</div>` : ''}
          <div class="preview-root" data-preview-root></div>
          <p class="preview-note" data-preview-note hidden></p>
          <p class="preview-event" data-preview-event hidden></p>
        </div>
      </div>
    </section>

    <section class="detail-section" aria-labelledby="example-title">
      <h2 id="example-title">${escapeHtml(t('example'))}</h2>
      <div class="code-block">
        <pre><code data-example-code>${escapeHtml(component.example)}</code></pre>
        <button type="button" class="copy-btn copy-btn-code" data-copy-example>
          <span data-copy-label>${escapeHtml(t('copy'))}</span>
        </button>
      </div>
      <p class="manifest-note">${escapeHtml(t('manifestNote'))}</p>
    </section>

    ${variantsSection(component)}

    <section class="detail-section">
      <h2>${escapeHtml(t('api'))} · ${escapeHtml(t('attributes'))}</h2>
      ${apiTable(component.attributes, t('noAttributes'), [
        { label: t('name'), render: (item) => `<code>${escapeHtml(item.name)}</code>` },
        { label: t('type'), render: (item) => escapeHtml(item.type ?? '—') },
        { label: t('valuesDefault'), render: valuesAndDefault },
        { label: t('description'), render: (item) => escapeHtml(item.description ?? '—') },
      ])}
    </section>

    ${chipSection(t('properties'), component.properties)}
    ${chipSection(t('methods'), component.methods)}

    <section class="detail-section">
      <h2>${escapeHtml(t('events'))}</h2>
      ${apiTable(component.events, t('noEvents'), [
        { label: t('name'), render: (item) => `<code>${escapeHtml(item.name)}</code>` },
        { label: t('description'), render: (item) => escapeHtml(item.description ?? '—') },
      ])}
    </section>

    <section class="detail-section">
      <h2>${escapeHtml(t('slots'))}</h2>
      ${apiTable(component.slots, t('noSlots'), [
        { label: t('name'), render: (item) => `<code>${escapeHtml(item.name)}</code>` },
        { label: t('description'), render: (item) => escapeHtml(item.description ?? '—') },
      ])}
    </section>

    ${childElementSection(component)}
    ${guidanceSection(component)}

    ${related.length > 0 ? `
      <section class="detail-section">
        <h2>${escapeHtml(t('related'))}</h2>
        <div class="related-list">
          ${related.map((item) => `<a href="#${escapeHtml(item.tag)}">${escapeHtml(item.name)}</a>`).join('')}
        </div>
      </section>
    ` : ''}

    <nav class="detail-pager" aria-label="${escapeHtml(component.name)}">
      ${previous ? `
        <a href="#${escapeHtml(previous.tag)}">
          <span>← ${escapeHtml(t('previous'))}</span>
          <strong>${escapeHtml(previous.name)}</strong>
        </a>
      ` : '<span></span>'}
      ${next ? `
        <a class="pager-next" href="#${escapeHtml(next.tag)}">
          <span>${escapeHtml(t('next'))} →</span>
          <strong>${escapeHtml(next.name)}</strong>
        </a>
      ` : '<span></span>'}
    </nav>
  `;

  applyAxes();
  enhancePreview(component, isToast ? "<p class=\"preview-note\">toast('Order saved', 'success')</p>" : markup);
}

function setPreviewNote(message) {
  const note = content.querySelector('[data-preview-note]');
  if (!note) return;
  note.textContent = message;
  note.hidden = !message;
}

function preparePreviewMarkup(markup, component) {
  // Example media files are documentation placeholders, not catalog assets.
  // Strip them before insertion so the browser never requests /photos/...;
  // the copyable example keeps the original src.
  return markup
    .replace(/<img\b[^>]*\balt="([^"]*)"[^>]*>/gi, '<div class="preview-target">$1</div>')
    .replace(/<img\b[^>]*>/gi, `<div class="preview-target">${escapeHtml(component.name)}</div>`)
    .replace(/\s(?:src|poster)="\/[^"]*"/gi, '');
}

function enhancePreview(component, markup) {
  const root = content.querySelector('[data-preview-root]');
  if (!root) return;

  // Parse in a detached node first (like Storybook's el helper): child
  // elements upgrade before the parent connects, so composite components
  // such as kanban/tree never see half-upgraded children.
  const detached = document.createElement('div');
  detached.innerHTML = preparePreviewMarkup(markup, component);
  root.append(...detached.childNodes);
  const element = root.querySelector(component.tag);

  const mediaTags = ['aet-audio-player', 'aet-video-player', 'aet-pdf-viewer', 'aet-image', 'aet-avatar', 'aet-image-cropper', 'aet-carousel'];
  if (mediaTags.includes(component.tag)) setPreviewNote(t('mediaNote'));

  if (component.tag === 'aet-chart' && element) {
    element.data = {
      labels: ['Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
      series: [
        { name: 'Completed', values: [86, 92, 104, 97, 112, 128] },
        { name: 'Overdue', values: [6, 4, 9, 5, 3, 7] },
      ],
    };
  }

  if (component.tag === 'aet-data-grid' && element) {
    element.columns = [
      { key: 'id', label: 'Order', sortable: true },
      { key: 'customer', label: 'Customer', sortable: true },
      { key: 'vehicle', label: 'Vehicle' },
      { key: 'status', label: 'Status', sortable: true },
      { key: 'amount', label: 'Amount', sortable: true, align: 'end' },
    ];
    element.data = [
      { id: 1042, customer: 'Maria Silva', vehicle: 'Onix 1.0', status: 'In progress', amount: 'R$ 640' },
      { id: 1041, customer: 'João Prado', vehicle: 'Hilux SRX', status: 'Waiting for part', amount: 'R$ 1,280' },
      { id: 1040, customer: 'Ana Costa', vehicle: 'HB20', status: 'Completed', amount: 'R$ 390' },
      { id: 1039, customer: 'Pedro Lima', vehicle: 'Corolla Cross', status: 'Overdue', amount: 'R$ 2,150' },
      { id: 1038, customer: 'Lúcia Mendes', vehicle: 'Compass', status: 'Completed', amount: 'R$ 980' },
      { id: 1037, customer: 'Rafael Nunes', vehicle: 'HB20S', status: 'In progress', amount: 'R$ 720' },
    ];
  }

  if (component.tag === 'aet-diff-viewer' && element) {
    element.oldText = 'language: glass\ntheme: dark\ndensity: comfortable\n';
    element.newText = 'language: fun\nmode: pop\ntheme: dark\ndensity: compact\n';
  }

  if (component.tag === 'aet-markdown-editor' && element) {
    element.value = '## Release notes\n\n- **83 components** in the catalog\n- Live preview in four languages\n';
  }

  if (component.tag === 'aet-rich-text' && element) {
    element.value = '<p>Customer approved the <strong>brake service</strong>.</p>';
  }

  if (component.tag === 'aet-scroll-area' && element) {
    element.innerHTML = Array.from({ length: 8 }, (_, index) => (
      `<p><strong>#${1042 - index}</strong> — Work order updated and customer notified.</p>`
    )).join('');
  }

  if (component.tag === 'aet-tour' && element && !root.querySelector('#orders')) {
    const target = document.createElement('div');
    target.id = 'orders';
    target.className = 'preview-target';
    target.textContent = 'Orders';
    root.prepend(target);
  }

  for (const event of component.events ?? []) {
    root.addEventListener(event.name, (customEvent) => {
      const output = content.querySelector('[data-preview-event]');
      if (!output) return;
      let detail = '';
      try {
        detail = customEvent.detail === undefined ? '' : ` ${JSON.stringify(customEvent.detail)}`;
      } catch {
        detail = '';
      }
      output.innerHTML = `${escapeHtml(t('eventLabel'))}: <code>${escapeHtml(event.name + detail.slice(0, 220))}</code>`;
      output.hidden = false;
    });
  }
}

function renderContent({ focusHeading = false } = {}) {
  const component = selectedComponent();
  if (component && !query && category === 'all') renderDetail(component);
  else renderOverview();

  if (focusHeading && !initialRender) {
    content.querySelector('[data-catalog-heading]')?.focus({ preventScroll: true });
  }
}

function renderAll({ focusHeading = false } = {}) {
  renderCategoryNav();
  renderComponentNav();
  renderResultCount();
  renderContent({ focusHeading });
  applyAxes();
}

async function copyText(text) {
  if (navigator.clipboard?.writeText) {
    await navigator.clipboard.writeText(text);
    return;
  }
  const area = document.createElement('textarea');
  area.value = text;
  area.setAttribute('readonly', '');
  area.style.position = 'fixed';
  area.style.opacity = '0';
  document.body.append(area);
  area.select();
  document.execCommand('copy');
  area.remove();
}

async function copyExample(button) {
  const component = selectedComponent();
  if (!component) return;
  try {
    await copyText(component.example);
    status.textContent = t('copiedStatus');
    const label = button.querySelector('[data-copy-label]') ?? button;
    const original = label.textContent;
    label.textContent = t('copied');
    setTimeout(() => { label.textContent = original; }, 1800);
  } catch {
    status.textContent = t('copyFailed');
  }
}

function clearFilters() {
  query = '';
  category = 'all';
  searchInput.value = '';
  if (window.location.hash !== '#all') history.replaceState(null, '', '#all');
  selectedTag = null;
  renderAll();
  searchInput.focus();
}

categoryNav.addEventListener('click', (event) => {
  const button = event.target.closest('[data-category]');
  if (!button) return;
  category = button.dataset.category;
  selectedTag = null;
  history.replaceState(null, '', '#all');
  renderAll();
});

searchInput.addEventListener('input', () => {
  query = searchInput.value.trim();
  if (query && selectedTag) {
    selectedTag = null;
    history.replaceState(null, '', '#all');
  }
  renderComponentNav();
  renderResultCount();
  renderContent();
});

content.addEventListener('click', async (event) => {
  const clearButton = event.target.closest('[data-clear-filters]');
  if (clearButton) {
    clearFilters();
    return;
  }

  const copyButton = event.target.closest('[data-copy-example]');
  if (copyButton) {
    await copyExample(copyButton);
    return;
  }

  const previewAction = event.target.closest('[data-preview-action]');
  if (previewAction) {
    const component = selectedComponent();
    const root = content.querySelector('[data-preview-root]');
    const element = component ? root?.querySelector(component.tag) : null;
    if (previewAction.dataset.previewAction === 'toast') {
      const { toast } = await import('../assets/aether/src/toast.js');
      toast('Order saved', 'success');
    } else if (previewAction.dataset.previewAction === 'tour') {
      element?.start?.();
    } else {
      element?.show?.();
    }
    return;
  }

  const previewRoot = event.target.closest('[data-preview-root]');
  const link = event.target.closest('a[href], [href]');
  if (previewRoot && link) {
    event.preventDefault();
    setPreviewNote(t('previewLinkDisabled'));
    status.textContent = t('previewLinkDisabled');
  }
});

content.addEventListener('submit', (event) => {
  if (event.target.closest('[data-preview-root]')) event.preventDefault();
});

for (const button of document.querySelectorAll('[data-locale]')) {
  button.addEventListener('click', () => applyLocale(button.dataset.locale));
}
for (const button of document.querySelectorAll('[data-axis-language]')) {
  button.addEventListener('click', () => { axes.language = button.dataset.axisLanguage; applyAxes(); });
}
for (const button of document.querySelectorAll('[data-axis-glass-mode]')) {
  button.addEventListener('click', () => { axes.glassMode = button.dataset.axisGlassMode; applyAxes(); });
}
for (const button of document.querySelectorAll('[data-axis-fun-mode]')) {
  button.addEventListener('click', () => { axes.mode = button.dataset.axisFunMode; applyAxes(); });
}
for (const button of document.querySelectorAll('[data-axis-theme]')) {
  button.addEventListener('click', () => { axes.theme = button.dataset.axisTheme; applyAxes(); });
}
for (const button of document.querySelectorAll('[data-axis-density]')) {
  button.addEventListener('click', () => { axes.density = button.dataset.axisDensity; applyAxes(); });
}

document.addEventListener('keydown', (event) => {
  const target = event.target;
  const isTyping = target instanceof HTMLInputElement
    || target instanceof HTMLTextAreaElement
    || target instanceof HTMLSelectElement
    || target?.isContentEditable;
  if (event.key === '/' && !isTyping) {
    event.preventDefault();
    searchInput.focus();
    searchInput.select();
  }
  if (event.key === 'Escape' && document.activeElement === searchInput && searchInput.value) {
    clearFilters();
  }
});

window.addEventListener('hashchange', () => {
  selectedTag = selectedTagFromHash();
  if (selectedTag) {
    query = '';
    category = 'all';
    searchInput.value = '';
  }
  renderAll({ focusHeading: true });
  document.querySelector('.catalog-shell')?.scrollIntoView({ block: 'start', behavior: 'instant' });
});

async function init() {
  applyLocale(locale);
  applyAxes();
  try {
    const response = await fetch('../assets/aether/src/manifest.json', {
      headers: { Accept: 'application/json' },
    });
    if (!response.ok) throw new Error(`Manifest request failed: ${response.status}`);
    const manifest = await response.json();
    components = sortComponents(manifest.components ?? []);
    if (components.length === 0) throw new Error('Manifest has no components');
    renderAll();
    if (selectedTag) document.querySelector('.catalog-shell')?.scrollIntoView({ block: 'start', behavior: 'instant' });
  } catch (error) {
    console.error(error);
    content.innerHTML = `
      <div class="catalog-error" role="alert">
        <h2>${escapeHtml(t('loadErrorTitle'))}</h2>
        <p>${escapeHtml(t('loadErrorBody'))}</p>
        <p><a href="../storybook/">Storybook</a> · <a href="../llms-full.txt">llms-full.txt</a></p>
      </div>
    `;
  } finally {
    initialRender = false;
  }
}

init();
