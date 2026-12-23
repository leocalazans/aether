/**
 * EXPERIMENT — Same screen, four languages.
 *
 * The proof recommended in AETHER's origin (2026-11-26): a realistic
 * dashboard rendered once per design language (+ Fun in cartoon mode),
 * with EXACTLY the same HTML and the same components. Only the
 * data-aether-language attribute changes (plus data-aether-mode on the
 * fifth block). If the screen stays beautiful, consistent and usable in
 * all five versions, the single Core is proven: one contract, four
 * identities.
 *
 * i18n: local copy, English by default, pt-BR via the `locale` global.
 */

const copy = {
  en: {
    workOrders: 'Work orders',
    customers: 'Customers',
    inventory: 'Inventory',
    newJob: 'New job',
    shop: 'Central Auto Shop',
    greeting: 'Good morning, Leo',
    dateLine: 'Wednesday, December 23 — 18 open work orders.',
    stockAlert: 'Front brake pad stock below the minimum: 3 sets remaining.',
    openJobs: 'Open work orders',
    waitingPart: '4 waiting for parts',
    monthlyRevenue: 'Revenue this month',
    revenueValue: 'R$ 42,380',
    vsNovember: '+12% vs. November',
    averageTicket: 'Average ticket',
    ticketValue: 'R$ 612',
    completedJobs: '69 jobs completed',
    tokensValue: '1,840',
    tokensPlan: 'of 5,000 on the plan',
    job: 'Job',
    vehicle: 'Vehicle',
    customer: 'Customer',
    status: 'Status',
    amount: 'Amount',
    inProgress: 'In progress',
    waitingPartBadge: 'Waiting for part',
    completed: 'Completed',
    overdue: 'Overdue',
    amounts: ['R$ 640.00', 'R$ 1,280.00', 'R$ 390.00', 'R$ 2,150.00'],
    scheduleTitle: 'Schedule a follow-up',
    service: 'Service',
    scheduledService: 'Scheduled service',
    brakes: 'Brakes',
    suspension: 'Suspension',
    notifyWhatsapp: 'Notify via WhatsApp',
    schedule: 'Schedule',
    cancel: 'Cancel',
    blocks: {
      glass: 'Material, transparency and depth. Premium and restrained — it wins by impact.',
      fun: 'Personality and expression, never childish. Square, blocky shapes — it wins by emotion.',
      mdl: 'Familiarity and productivity, inspired by current Material without copying — it wins by habit.',
      minimal: 'Essentiality, precision and monochrome timelessness — it wins by maturity.',
      funCartoon:
        'The same Fun in expressive cartoon mode: art direction, not another design system.',
    },
  },
  'pt-BR': {
    workOrders: 'Ordens de serviço',
    customers: 'Clientes',
    inventory: 'Estoque',
    newJob: 'Nova OS',
    shop: 'Oficina Central',
    greeting: 'Bom dia, Leo',
    dateLine: 'Quarta-feira, 23 de dezembro — 18 ordens de serviço abertas.',
    stockAlert: 'Estoque da pastilha dianteira abaixo do mínimo: 3 jogos restantes.',
    openJobs: 'OS abertas',
    waitingPart: '4 aguardando peça',
    monthlyRevenue: 'Faturamento do mês',
    revenueValue: 'R$ 42.380',
    vsNovember: '+12% vs. novembro',
    averageTicket: 'Ticket médio',
    ticketValue: 'R$ 612',
    completedJobs: '69 OS concluídas',
    tokensValue: '1.840',
    tokensPlan: 'de 5.000 no plano',
    job: 'OS',
    vehicle: 'Veículo',
    customer: 'Cliente',
    status: 'Status',
    amount: 'Valor',
    inProgress: 'Em execução',
    waitingPartBadge: 'Aguardando peça',
    completed: 'Concluída',
    overdue: 'Atrasada',
    amounts: ['R$ 640,00', 'R$ 1.280,00', 'R$ 390,00', 'R$ 2.150,00'],
    scheduleTitle: 'Agendar retorno',
    service: 'Serviço',
    scheduledService: 'Revisão programada',
    brakes: 'Freios',
    suspension: 'Suspensão',
    notifyWhatsapp: 'Avisar por WhatsApp',
    schedule: 'Agendar',
    cancel: 'Cancelar',
    blocks: {
      glass: 'Material, transparência e profundidade. Premium e contido — conquista pelo impacto.',
      fun: 'Personalidade e expressão, sem ser infantil. Formas quadradas, de bloco — conquista pela emoção.',
      mdl: 'Familiaridade e produtividade, inspirado no Material vigente sem copiar — conquista pelo costume.',
      minimal: 'Essencialidade, precisão e atemporalidade monocromática — conquista pela maturidade.',
      funCartoon:
        'O mesmo Fun em modo expressivo cartoon: direção de arte, não outro design system.',
    },
  },
};

const t = (globals) => copy[globals?.locale] ?? copy.en;

const dashboard = (c) => `
  <aet-nav>
    <strong>AutoControl</strong>
    <a href="#" aria-current="page">Dashboard</a>
    <a href="#">${c.workOrders}</a>
    <a href="#">${c.customers}</a>
    <a href="#">${c.inventory}</a>
    <aet-avatar initials="LC"></aet-avatar>
    <aet-button variant="primary" size="sm">${c.newJob}</aet-button>
  </aet-nav>

  <aet-breadcrumb>
    <a href="#">${c.shop}</a>
    <a href="#" aria-current="page">Dashboard</a>
  </aet-breadcrumb>

  <h2 style="margin:0">${c.greeting}</h2>
  <p style="margin:0;color:var(--aet-color-text-muted,var(--aether-color-text-muted))">
    ${c.dateLine}
  </p>

  <aet-alert variant="warning">
    ${c.stockAlert}
  </aet-alert>

  <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(12rem,1fr));gap:var(--aet-space-4,1rem)">
    <aet-card>
      <h3>${c.openJobs}</h3>
      <p style="font-size:var(--aet-size-xl,1.75rem);margin:0">18</p>
      <aet-badge variant="warning">${c.waitingPart}</aet-badge>
    </aet-card>
    <aet-card>
      <h3>${c.monthlyRevenue}</h3>
      <p style="font-size:var(--aet-size-xl,1.75rem);margin:0">${c.revenueValue}</p>
      <aet-badge variant="success">${c.vsNovember}</aet-badge>
    </aet-card>
    <aet-card>
      <h3>${c.averageTicket}</h3>
      <p style="font-size:var(--aet-size-xl,1.75rem);margin:0">${c.ticketValue}</p>
      <aet-badge variant="info">${c.completedJobs}</aet-badge>
    </aet-card>
    <aet-card>
      <h3>GraxaAI — tokens</h3>
      <p style="font-size:var(--aet-size-xl,1.75rem);margin:0">${c.tokensValue}</p>
      <aet-progress value="1840" max="5000"></aet-progress>
      <p>${c.tokensPlan}</p>
    </aet-card>
  </div>

  <aet-table>
    <table>
      <thead><tr><th>${c.job}</th><th>${c.vehicle}</th><th>${c.customer}</th><th>${c.status}</th><th>${c.amount}</th></tr></thead>
      <tbody>
        <tr><td>#1042</td><td>Gol 1.6 — ABC1D23</td><td>Maria Silva</td><td><aet-badge variant="info">${c.inProgress}</aet-badge></td><td>${c.amounts[0]}</td></tr>
        <tr><td>#1041</td><td>Onix LT — XYZ9K87</td><td>João Pereira</td><td><aet-badge variant="warning">${c.waitingPartBadge}</aet-badge></td><td>${c.amounts[1]}</td></tr>
        <tr><td>#1040</td><td>HB20 — DEF4G56</td><td>Ana Costa</td><td><aet-badge variant="success">${c.completed}</aet-badge></td><td>${c.amounts[2]}</td></tr>
        <tr><td>#1039</td><td>Corolla — GHI7J89</td><td>Carlos Lima</td><td><aet-badge variant="danger">${c.overdue}</aet-badge></td><td>${c.amounts[3]}</td></tr>
      </tbody>
    </table>
  </aet-table>

  <aet-pagination total="12" current="1"></aet-pagination>

  <aet-card>
    <h3>${c.scheduleTitle}</h3>
    <div style="display:flex;flex-direction:column;gap:var(--aet-space-3,0.75rem)">
      <aet-input label="${c.customer}" name="customer" value="Maria Silva"></aet-input>
      <aet-select label="${c.service}" name="service" value="scheduled">
        <option value="scheduled">${c.scheduledService}</option>
        <option value="brakes">${c.brakes}</option>
        <option value="suspension">${c.suspension}</option>
      </aet-select>
      <aet-checkbox label="${c.notifyWhatsapp}" name="notify" checked></aet-checkbox>
      <div style="display:flex;gap:var(--aet-space-3,0.75rem);flex-wrap:wrap">
        <aet-button variant="primary">${c.schedule}</aet-button>
        <aet-button variant="ghost">${c.cancel}</aet-button>
      </div>
    </div>
  </aet-card>
`;

const block = (c, title, description, attrs) => `
  <section ${attrs}
    style="display:flex;flex-direction:column;gap:var(--aet-space-4,1rem);
           padding:var(--aet-space-6,1.5rem);border-radius:var(--aet-radius-lg,14px);
           background:var(--aet-color-bg,var(--aether-color-bg));
           color:var(--aet-color-text,var(--aether-color-text));
           border:1px solid var(--aet-color-border,var(--aether-color-border))">
    <header>
      <h2 style="margin:0">${title}</h2>
      <p style="margin:0;color:var(--aet-color-text-muted,var(--aether-color-text-muted))">${description}</p>
    </header>
    <aet-divider></aet-divider>
    ${dashboard(c)}
  </section>`;

export default {
  title: 'Experiments/Same Screen, Four Languages',
  parameters: {
    docs: {
      description: {
        component:
          'The same dashboard, the same HTML, the same components — only data-aether-language changes. ' +
          "This is the single-Core proof designed in AETHER's origin (2026-11-26). " +
          'Theme and density from the toolbar apply to all five blocks.',
      },
    },
  },
};

export const FiveVersions = {
  name: 'Glass · Fun · MDL · Minimal · Fun + Cartoon',
  render: (args, { globals }) => {
    const c = t(globals);
    const theme = globals?.theme ?? 'dark';
    const density = globals?.density ?? 'comfortable';
    const base = `data-aether-theme="${theme}" data-aether-density="${density}"`;
    return `
      <div style="display:flex;flex-direction:column;gap:var(--aet-space-8,2rem)">
        ${block(c, '1 · Glass', c.blocks.glass,
          `data-aether-language="glass" ${base}`)}
        ${block(c, '2 · Fun', c.blocks.fun,
          `data-aether-language="fun" ${base}`)}
        ${block(c, '3 · MDL', c.blocks.mdl,
          `data-aether-language="mdl" ${base}`)}
        ${block(c, '4 · Minimal', c.blocks.minimal,
          `data-aether-language="minimal" ${base}`)}
        ${block(c, '5 · Fun + Cartoon', c.blocks.funCartoon,
          `data-aether-language="fun" data-aether-mode="cartoon" ${base}`)}
      </div>`;
  },
};
