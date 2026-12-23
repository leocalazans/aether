import { stack, section } from '../_helpers.js';

// i18n: local copy, English by default, pt-BR via the `locale` global.
const copy = {
  en: {
    section: 'Product (auto shop)',
    fourMenus: 'The same menu, four systems',
    fourMenusNote: 'Same markup in every column — only data-aether-language changes. Glass floats as a lit capsule with no side bar, Fun is a printed block with a hard shadow, MDL is a borderless tonal pill, Minimal is text, space and a 2px rule. There is no generic side border anymore.',
    topbar: 'Topbar (same system, horizontal)',
    workOrders: 'Work orders',
    estimates: 'Estimates',
    customers: 'Customers',
    inventory: 'Inventory',
    settings: 'Settings',
    reports: 'Reports',
    newJob: 'New job',
  },
  'pt-BR': {
    section: 'Produto (oficina)',
    fourMenus: 'O mesmo menu, quatro sistemas',
    fourMenusNote: 'Mesmo markup em todas as colunas — só muda o data-aether-language. O Glass flutua como cápsula acesa sem barra lateral, o Fun é bloco impresso com sombra dura, o MDL é pílula tonal sem borda, o Minimal é texto, espaço e um fio de 2px. Não existe mais borda lateral genérica.',
    topbar: 'Topbar (mesmo sistema, horizontal)',
    workOrders: 'Ordens de serviço',
    estimates: 'Orçamentos',
    customers: 'Clientes',
    inventory: 'Estoque',
    settings: 'Configurações',
    reports: 'Relatórios',
    newJob: 'Nova OS',
  },
};

const t = (globals) => copy[globals?.locale] ?? copy.en;

export default {
  title: 'Components/Navigation/Nav',
  tags: ['autodocs'],
  parameters: {
    docs: {
      description: {
        component: 'Primary navigation with the current section marked via aria-current. Each language has its own menu system (floating glass capsule, printed block, tonal pill, or hairline and space) — driven by nav/layout/shadow tokens, same markup.',
      },
    },
  },
};

export const PrimaryNavigation = {
  name: 'Primary navigation',
  render: (args, { globals }) => {
    const c = t(globals);
    return stack(
      section(c.section, `
        <aet-nav>
          <a href="#" aria-current="page">${c.workOrders}</a>
          <a href="#">${c.estimates}</a>
          <a href="#">${c.customers}</a>
          <a href="#">${c.inventory}</a>
          <a href="#">GraxaAI</a>
          <a href="#">${c.settings}</a>
        </aet-nav>`),
    );
  },
};

export const WithPrimaryAction = {
  name: 'With primary action',
  render: (args, { globals }) => {
    const c = t(globals);
    return `
      <aet-nav>
        <a href="#" aria-current="page">Dashboard</a>
        <a href="#">${c.reports}</a>
        <aet-button variant="primary" size="sm">${c.newJob}</aet-button>
      </aet-nav>`;
  },
};

const menu = (c, layout = '') => `
  <aet-nav ${layout}>
    <a href="#" aria-current="page">${c.workOrders}</a>
    <a href="#">${c.estimates}</a>
    <a href="#">${c.customers}</a>
    <a href="#">${c.inventory}</a>
    <a href="#">${c.settings}</a>
  </aet-nav>`;

export const FourMenus = {
  name: 'Same menu, four languages',
  render: (args, { globals }) => {
    const c = t(globals);
    const theme = globals?.theme === 'light' ? 'light' : 'dark';
    const column = (language, label, extra = '') => `
      <div data-aether-language="${language}" data-aether-theme="${theme}"
           style="background:var(--aet-color-bg);color:var(--aet-color-text);
                  border:var(--aet-border-width) solid var(--aet-color-border);
                  border-radius:var(--aet-radius-lg);padding:var(--aet-space-4);
                  display:flex;flex-direction:column;gap:var(--aet-space-3);overflow:hidden">
        <strong style="font-family:var(--aet-font-display);
                       font-weight:var(--aet-type-display-weight);
                       letter-spacing:var(--aet-type-display-tracking)">${label}</strong>
        ${extra}
        <div style="position:relative">${menu(c)}</div>
      </div>`;
    // Glass precisa de cor atrás para refratar: wallpaper de tokens.
    const wallpaper = `
      <div aria-hidden="true" style="position:relative;height:0">
        <div style="position:absolute;inset:-1rem -1rem auto -1rem;height:16rem;
                    border-radius:var(--aet-radius-lg);filter:blur(2rem);
                    background:
                      radial-gradient(12rem 8rem at 15% 0%,
                        color-mix(in srgb, var(--aet-color-accent) 55%, var(--aet-color-bg)), transparent 70%),
                      radial-gradient(12rem 8rem at 90% 20%,
                        color-mix(in srgb, var(--aet-color-info) 55%, var(--aet-color-bg)), transparent 70%),
                      radial-gradient(10rem 7rem at 55% 110%,
                        color-mix(in srgb, var(--aet-color-warning) 45%, var(--aet-color-bg)), transparent 70%)">
        </div>
      </div>`;
    return stack(`
      ${section(c.fourMenus, `
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(13rem,1fr));
                    gap:var(--aet-space-4);align-items:start">
          ${column('glass', 'Glass', wallpaper)}
          ${column('fun', 'Fun')}
          ${column('mdl', 'MDL')}
          ${column('minimal', 'Minimal')}
        </div>
        <p style="margin:var(--aet-space-3) 0 0;color:var(--aet-color-text-muted);
                  font-size:var(--aet-size-sm);max-width:48rem">${c.fourMenusNote}</p>`)}
      ${section(c.topbar, menu(c, 'layout="topbar"'))}
    `);
  },
};
