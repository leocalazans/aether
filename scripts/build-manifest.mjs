#!/usr/bin/env node
/**
 * Gera a camada "AI-ready" do AETHER a partir da fonte:
 *   - src/manifest.json  (manifesto dos componentes + linguagens + regras)
 *   - llms.txt           (índice curto, markdown-first, p/ agentes)
 *   - llms-full.txt      (documentação completa em um arquivo)
 *
 * O que é extraído do código (nunca duplicar à mão):
 *   tags (src/components/aet-*.js), observedAttributes, slots, eventos
 *   (_emit/CustomEvent), propriedades/métodos públicos, valores de enum
 *   (header do arquivo + seletores :host([attr="valor"])), linguagens/modos
 *   (chaves de tokens/aether.tokens.json) e versão (package.json).
 * O que é curado aqui: descrições EN, exemplos copiáveis, do/don't e regras.
 *
 * Uso: node scripts/build-manifest.mjs   (rode após mudar componente/token/versão)
 */
import { readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const read = (p) => readFileSync(join(root, p), 'utf8');
const pkg = JSON.parse(read('package.json'));
const tokens = JSON.parse(read('tokens/aether.tokens.json'));

/* ------------------------------------------------------------------ */
/* Extração da fonte                                                   */
/* ------------------------------------------------------------------ */

function extract(source) {
  const attributes = new Set();
  for (const m of source.matchAll(/observedAttributes\s*=\s*\[([^\]]*)\]/g)) {
    for (const a of m[1].matchAll(/'([a-z-]+)'/g)) attributes.add(a[1]);
  }
  // aet-input declara `const ATTRS = [...]` e referencia a constante.
  const constAttrs = source.match(/const ATTRS\s*=\s*\[([^\]]*)\]/);
  if (constAttrs) {
    for (const a of constAttrs[1].matchAll(/'([a-z-]+)'/g)) attributes.add(a[1]);
  }

  const events = new Set();
  for (const m of source.matchAll(/_emit\('([a-z-]+)'/g)) events.add(m[1]);
  for (const m of source.matchAll(/new (?:CustomEvent|Event)\('([a-z-]+)'/g)) {
    events.add(m[1]);
  }

  const slots = new Set();
  for (const m of source.matchAll(/<slot(?:\s+name="([^"]+)")?\s*>/g)) {
    slots.add(m[1] ?? 'default');
  }

  const properties = new Set();
  for (const m of source.matchAll(/^\s+(?:get|set)\s+([a-zA-Z]+)/gm)) {
    if (!m[1].startsWith('_')) properties.add(m[1]);
  }

  const methods = new Set();
  for (const m of source.matchAll(/^\s{2}([a-zA-Z]+)\([^)]*\)\s*\{/gm)) {
    if (!['constructor', 'render', 'sync', 'connectedCallback',
      'disconnectedCallback', 'attributeChangedCallback'].includes(m[1])) {
      methods.add(m[1]);
    }
  }

  // Valores de enum: `variant="a|b|c"` no header + :host([attr="valor"]).
  const enums = {};
  const header = source.match(/^\/\*\*([\s\S]*?)\*\//)?.[1] ?? '';
  for (const m of header.matchAll(/([a-z-]+)="([a-z-]+(?:\|[a-z-]+)+)"/g)) {
    enums[m[1]] = m[2].split('|');
  }
  for (const m of source.matchAll(/:host\(\[([a-z-]+)="([a-z-]+)"\]\)/g)) {
    (enums[m[1]] ??= []);
    if (!enums[m[1]].includes(m[2])) enums[m[1]].push(m[2]);
  }
  return { attributes, events, slots, properties, methods, enums };
}

/* ------------------------------------------------------------------ */
/* Curadoria (EN — é a língua dos agentes que consomem)                */
/* ------------------------------------------------------------------ */

const BOOLEAN_ATTRS = new Set([
  'checked', 'disabled', 'required', 'readonly', 'multiple', 'loading',
  'dismissible', 'dot', 'elevated', 'interactive', 'open', 'persistent',
  'indeterminate', 'hide-value', 'striped', 'compact',
]);
const NUMBER_ATTRS = new Set([
  'total', 'current', 'value', 'max', 'min', 'step', 'rows', 'lines',
  'maxlength', 'minlength', 'duration', 'selected',
]);

const ATTR_DESCRIPTIONS = {
  label: 'Visible label / accessible name.',
  name: 'Form field name (submitted via FormData) or group name.',
  value: 'Current value; reflected as a property on form controls.',
  disabled: 'Disables the control; blocks interaction and form submission.',
  required: 'Marks the field as required for native form validation.',
  hint: 'Helper text shown under the field, linked via aria-describedby.',
  error: 'Error message; switches the field to the invalid state.',
  placeholder: 'Placeholder text (never a substitute for label).',
  variant: 'Visual/semantic variant.',
  size: 'Size step on the closed scale.',
  checked: 'Checked/on state; reflected as a property.',
  title: 'Title text.',
  description: 'Supporting description text.',
};

const COMPONENTS = {
  'aet-alert': {
    name: 'Alert', category: 'feedback',
    description: 'Inline status message with icon + text. `danger` renders role="alert", other variants role="status". Dismissing emits a cancelable `aet-close`.',
    defaults: { variant: 'info' },
    events: { 'aet-close': 'Fired on dismiss; detail { variant }. preventDefault() keeps the alert.' },
    slots: { default: 'Message content.' },
    example: '<aet-alert variant="warning" title="Low stock" dismissible>\n  Only 2 brake pads left for this model.\n</aet-alert>',
    do: ['Always include text: icon and color reinforce, never carry the meaning alone.', 'Use `danger` only for errors that need immediate attention (role="alert").'],
    dont: ["Don't use an alert for transient confirmations — use toast().", "Don't stack multiple dismissible alerts for the same problem."],
  },
  'aet-avatar': {
    name: 'Avatar', category: 'data',
    description: 'User/entity avatar: image from `src` (alt = `name`), falling back to initials derived from `name`. Decorative when `name` is empty.',
    defaults: { size: 'md' },
    extraEnums: { size: ['sm', 'md', 'lg', 'xl'] },
    example: '<aet-avatar name="Leonardo Calazans" src="/photos/leo.jpg" size="md"></aet-avatar>',
    do: ['Always pass `name` so initials and alt text exist even if the image fails.'],
    dont: ["Don't use avatar as a button; wrap it in a real link/button with its own label."],
  },
  'aet-badge': {
    name: 'Badge', category: 'feedback',
    description: 'Small status label. Meaning lives in the text; color is reinforcement only. `dot` adds a status dot.',
    defaults: { variant: 'neutral' },
    slots: { default: 'Badge text (the meaning).' },
    example: '<aet-badge variant="success" dot>Active</aet-badge>',
    do: ['Write the status as text ("Active", "Overdue"), not just a color.'],
    dont: ["Don't put long sentences or interactive elements inside a badge."],
  },
  'aet-breadcrumb': {
    name: 'Breadcrumb', category: 'navigation',
    description: 'Breadcrumb trail. Author writes semantic nav > ol > li > a in light DOM; separators are decorative CSS. Applies aria-current="page" to the last link when missing.',
    slots: { default: 'An <ol> of <li><a> items.' },
    example: '<aet-breadcrumb>\n  <ol>\n    <li><a href="/">Home</a></li>\n    <li><a href="/orders">Orders</a></li>\n    <li><a href="/orders/42">Order 42</a></li>\n  </ol>\n</aet-breadcrumb>',
    do: ['Keep real links with real hrefs; mark the current page last.'],
    dont: ["Don't fake the trail with buttons or spans — it is navigation."],
  },
  'aet-button': {
    name: 'Button', category: 'actions',
    description: 'Action button. `loading` shows a spinner, sets aria-busy and blocks clicks/submit. type="submit|reset" integrates with <form> via ElementInternals.',
    defaults: { variant: 'primary', size: 'md', type: 'button' },
    extraAttributes: ['name', 'value'],
    extraProperties: ['disabled'],
    events: { click: 'Native click on the host (suppressed while disabled/loading).' },
    slots: { default: 'Button label (text and/or icon).' },
    example: '<aet-button variant="primary" type="submit">Save order</aet-button>\n<aet-button variant="ghost">Cancel</aet-button>',
    do: ['One primary button per view/section; secondary/ghost for the rest.', 'Use `loading` for async actions instead of disabling without feedback.'],
    dont: ["Don't use a button for navigation — use a link styled by context (aet-nav) or a plain <a>.", "Don't invent variants (e.g. variant=\"outline\"); only primary/secondary/ghost/danger exist."],
  },
  'aet-card': {
    name: 'Card', category: 'layout',
    description: 'Surface container with header/footer slots. `elevated` raises the shadow; `interactive` highlights on hover/focus-within for cards containing a link/button.',
    slots: { header: 'Card title area.', default: 'Card body.', footer: 'Actions area.' },
    example: '<aet-card elevated>\n  <h3 slot="header">Order #42</h3>\n  <p>Brake service — due Friday.</p>\n  <div slot="footer"><aet-button variant="secondary">Open</aet-button></div>\n</aet-card>',
    do: ['Put the clickable element inside the card; the card itself is not a button.'],
    dont: ["Don't nest cards inside cards to fake layout — use spacing tokens."],
  },
  'aet-checkbox': {
    name: 'Checkbox', category: 'forms',
    description: 'Form-associated checkbox. Label via `label` attribute or slot content. Submits `value` (default "on") only when checked, like the native checkbox. Native input/change events reach the host.',
    extraProperties: ['name', 'required', 'disabled', 'form'],
    events: { input: 'Native, composed; host.checked already synced.', change: 'Native, composed; host.checked already synced.' },
    slots: { default: 'Label content (alternative to the label attribute).' },
    example: '<aet-checkbox name="terms" value="accepted" required label="I accept the terms"></aet-checkbox>',
    do: ['Group related checkboxes in a <fieldset> with <legend>.'],
    dont: ["Don't use a checkbox for instant on/off settings — that is aet-switch."],
  },
  'aet-dialog': {
    name: 'Dialog', category: 'layout',
    description: 'Modal dialog on the native <dialog>: show() opens modal (focus trap, Esc closes, focus returns to opener), close(returnValue) closes. Backdrop click closes unless `persistent`. Any child with data-close closes on click.',
    events: {
      'aet-open': 'Fired when the dialog opens.',
      close: 'Fired when it closes; detail { returnValue }.',
    },
    slots: { header: 'Dialog title.', default: 'Dialog body.', footer: 'Actions.' },
    example: '<aet-dialog id="confirm" label="Delete order">\n  <h2 slot="header">Delete order #42?</h2>\n  <p>This cannot be undone.</p>\n  <div slot="footer">\n    <aet-button variant="ghost" data-close>Cancel</aet-button>\n    <aet-button variant="danger" id="confirm-delete">Delete</aet-button>\n  </div>\n</aet-dialog>\n<script type="module">\n  document.querySelector("#confirm").show();\n</script>',
    do: ['Always set `label` (accessible name) and a visible header.', 'Use `persistent` only when closing by accident would lose work.'],
    dont: ["Don't open dialogs on page load or chain dialogs.", "Don't hide essential content only inside a dialog."],
  },
  'aet-divider': {
    name: 'Divider', category: 'layout',
    description: 'Visual separator, optionally with a centered label ("or") or vertical orientation. Decorative unless labeled/vertical.',
    defaults: { orientation: 'horizontal' },
    extraEnums: { orientation: ['horizontal', 'vertical'] },
    example: '<aet-divider label="or"></aet-divider>',
    do: ['Use spacing first; a divider is for real grouping breaks.'],
    dont: ["Don't stack dividers as decoration."],
  },
  'aet-empty-state': {
    name: 'Empty State', category: 'feedback',
    description: 'Empty-list placeholder: title, description (attribute or default slot), optional icon and action slots. Always offer the next step.',
    slots: { icon: 'Optional illustration/icon.', default: 'Description (overrides the description attribute).', action: 'Call to action (usually aet-button).' },
    example: '<aet-empty-state title="No orders yet" description="Create the first work order to get started.">\n  <aet-button slot="action" variant="primary">New order</aet-button>\n</aet-empty-state>',
    do: ['Explain why it is empty and give one clear action.'],
    dont: ["Don't show an empty state while data is still loading — use aet-skeleton."],
  },
  'aet-input': {
    name: 'Input', category: 'forms',
    description: 'Form-associated text input (type text/email/password/number/date/…). Participates in <form>/FormData via `name`. Native input/change events reach the host with host.value synced. Supports hint/error/required and native validation attributes (min/max/pattern/…).',
    extraProperties: ['name', 'required', 'disabled', 'form'],
    events: { input: 'Native, composed; host.value already synced.', change: 'Native, composed; host.value already synced.' },
    defaults: { type: 'text' },
    example: '<aet-input label="Customer name" name="customer" placeholder="e.g. Ana Souza" required></aet-input>\n<aet-input label="Email" name="email" type="email" hint="We send the estimate here."></aet-input>',
    do: ['Always give a visible `label`; use `hint` for format help and `error` for validation messages.'],
    dont: ["Don't use placeholder as the label.", "Don't invent attributes like `variant` or `size` — input has none."],
  },
  'aet-nav': {
    name: 'Nav', category: 'navigation',
    description: 'Navigation landmark (sidebar or topbar layout). Links are real light-DOM <a> children; mark the current page with aria-current="page" — the component never guesses routes.',
    defaults: { layout: 'sidebar' },
    slots: { default: 'Real <a> links.' },
    example: '<aet-nav layout="sidebar" label="Main">\n  <a href="/" aria-current="page">Home</a>\n  <a href="/orders">Orders</a>\n  <a href="/customers">Customers</a>\n</aet-nav>',
    do: ['Set `label` when the page has more than one nav landmark.'],
    dont: ["Don't put buttons or divs where links belong."],
  },
  'aet-pagination': {
    name: 'Pagination', category: 'navigation',
    description: 'Page selector: `total` pages, `current` page (1-based). Clicking emits `aet-page-change` and updates `current`; fetching data is the caller\'s job. Long ranges collapse with ellipses.',
    events: { 'aet-page-change': 'detail { page } (1-based).' },
    example: '<aet-pagination total="12" current="3" label="Orders pages"></aet-pagination>',
    do: ['Listen to aet-page-change and load that page; keep `current` in sync with the URL/state.'],
    dont: ["Don't expect the component to navigate or fetch by itself."],
  },
  'aet-progress': {
    name: 'Progress', category: 'feedback',
    description: 'Progress bar with role="progressbar" and aria-valuenow/min/max. `indeterminate` omits the value. Percentage label shown unless `hide-value`.',
    defaults: { max: 100, variant: 'accent' },
    extraEnums: { variant: ['accent', 'success', 'warning', 'danger'] },
    example: '<aet-progress value="40" max="100" label="Importing parts"></aet-progress>\n<aet-progress indeterminate label="Loading"></aet-progress>',
    do: ['Give a `label` saying what is progressing.', 'Use indeterminate only when no fraction is known.'],
    dont: ["Don't fake a percentage that does not move."],
  },
  'aet-radio': {
    name: 'Radio', category: 'forms',
    description: 'Radio option; group by shared `name` (same form/document). Checking one unchecks the group; only the checked one submits. Arrow keys move focus+selection, Home/End jump — native radio behavior.',
    extraProperties: ['name', 'required', 'disabled', 'form'],
    events: { input: 'detail { value } on the newly checked radio.', change: 'detail { value } on the newly checked radio.' },
    example: '<fieldset>\n  <legend>Plan</legend>\n  <aet-radio name="plan" value="basic" label="Basic" checked></aet-radio>\n  <aet-radio name="plan" value="pro" label="Pro"></aet-radio>\n</fieldset>',
    do: ['Wrap the group in <fieldset><legend>; preselect the safest default.'],
    dont: ["Don't use radios for multi-select — use checkboxes.", "Don't mix names inside one group."],
  },
  'aet-select': {
    name: 'Select', category: 'forms',
    description: 'Form-associated select. Light-DOM <option>/<optgroup> children are read (cloned into the internal select) on connect and on mutation; originals are data only, like native select. Value from attribute, property or selected option.',
    extraProperties: ['name', 'required', 'disabled', 'form'],
    events: { input: 'Native, composed; host.value already synced.', change: 'Native, composed; host.value already synced.' },
    example: '<aet-select label="State" name="state" required>\n  <option value="">Select…</option>\n  <option value="SP">São Paulo</option>\n  <option value="RJ">Rio de Janeiro</option>\n</aet-select>',
    do: ['Include an empty placeholder option when no default should be chosen.'],
    dont: ["Don't build a custom dropdown from divs when aet-select fits."],
  },
  'aet-skeleton': {
    name: 'Skeleton', category: 'feedback',
    description: 'Loading placeholder (text lines, circle, rect). aria-hidden decoration: the PARENT announces loading with aria-busy="true" and removes it when real content arrives. Animation respects prefers-reduced-motion.',
    defaults: { variant: 'text', lines: 1 },
    extraEnums: { variant: ['text', 'circle', 'rect'] },
    example: '<div aria-busy="true" aria-label="Loading orders">\n  <aet-skeleton variant="text" lines="3"></aet-skeleton>\n  <aet-skeleton variant="rect" width="100%" height="8rem"></aet-skeleton>\n</div>',
    do: ['Mirror the shape of the content that will replace it; set aria-busy on the parent.'],
    dont: ["Don't leave skeletons up after an error — show aet-alert/aet-empty-state."],
  },
  'aet-switch': {
    name: 'Switch', category: 'forms',
    description: 'On/off toggle (internal checkbox with role="switch"). Form-associated like checkbox. For settings that take effect immediately.',
    extraProperties: ['name', 'required', 'disabled', 'form'],
    events: { input: 'Native, composed; host.checked already synced.', change: 'Native, composed; host.checked already synced.' },
    example: '<aet-switch name="notifications" label="Notifications" checked></aet-switch>',
    do: ['Label the thing being toggled, not the state ("Notifications", not "On").'],
    dont: ["Don't use a switch when the choice needs a Save button — use checkbox."],
  },
  'aet-table': {
    name: 'Table', category: 'data',
    description: 'Frame for a real semantic <table> (caption/scope/headers authored in light DOM) with horizontal scroll. `striped` zebra rows, `compact` denser cells. Deliberately not a data API — accessibility comes from real table markup.',
    slots: { default: 'A semantic <table>.' },
    example: '<aet-table striped>\n  <table>\n    <caption>Work orders</caption>\n    <thead><tr><th scope="col">Plate</th><th scope="col">Status</th></tr></thead>\n    <tbody><tr><td>ABC1D23</td><td><aet-badge variant="success">Done</aet-badge></td></tr></tbody>\n  </table>\n</aet-table>',
    do: ['Write caption + th scope="col"/"row"; put status text in badges.'],
    dont: ["Don't fake tables with divs, and don't invent columns/rows props — there are none."],
  },
  'aet-tabs': {
    name: 'Tabs', category: 'navigation',
    description: 'Tab set: children are <aet-tab label="…"> panels (registered together). Host builds the tablist (role=tablist/tab, aria-selected); arrow keys move+activate, Home/End jump (APG automatic activation).',
    extraAttributes: ['selected', 'label'],
    childElement: {
      tag: 'aet-tab',
      description: 'One tab panel inside aet-tabs.',
      attributes: ['label', 'disabled'],
    },
    events: { 'aet-tab-change': 'detail { index, label }.' },
    slots: { default: '<aet-tab> panels.' },
    example: '<aet-tabs label="Order details">\n  <aet-tab label="Overview">Summary…</aet-tab>\n  <aet-tab label="Parts">Parts list…</aet-tab>\n  <aet-tab label="History" disabled>History…</aet-tab>\n</aet-tabs>',
    do: ['Keep tab labels short nouns; disable, don\'t hide, unavailable tabs when users should know they exist.'],
    dont: ["Don't nest tab sets or use tabs as page navigation (use aet-nav)."],
  },
  'aet-textarea': {
    name: 'Textarea', category: 'forms',
    description: 'Form-associated multi-line text field with label/hint/error, rows, maxlength, readonly, autocomplete. Native input/change events reach the host.',
    extraProperties: ['name', 'required', 'disabled', 'form'],
    events: { input: 'Native, composed; host.value already synced.', change: 'Native, composed; host.value already synced.' },
    defaults: { rows: 4 },
    example: '<aet-textarea label="Notes" name="notes" rows="4" placeholder="Customer reported a noise when braking…"></aet-textarea>',
    do: ['Set rows to the expected answer size; use hint for length/format guidance.'],
    dont: ["Don't use textarea for single-line data — use aet-input."],
  },
  'aet-toast': {
    name: 'Toast', category: 'feedback',
    description: 'Toast region (aria-live="polite"; danger items use role="alert"). Preferred API is the toast() helper, which creates/reuses a singleton <aet-toast> in <body>. Auto-dismiss pauses on hover/focus; duration 0 keeps it until closed.',
    extraAttributes: ['variant', 'duration'],
    defaults: { variant: 'info', duration: 5000 },
    extraEnums: { variant: ['info', 'success', 'warning', 'danger'] },
    events: { 'aet-toast-close': 'detail { message, variant } when an item is dismissed.' },
    example: "import { toast } from 'aether-ds/toast';\n\ntoast('Order saved', 'success');\ntoast('Save failed', 'danger', { duration: 0 }); // stays until closed",
    do: ['Confirm completed actions with success; give errors duration 0 or an action path.'],
    dont: ["Don't put critical, must-read information only in a toast.", "Don't create multiple <aet-toast> regions — use the toast() singleton."],
  },
  'aet-tooltip': {
    name: 'Tooltip', category: 'feedback',
    description: 'Text tooltip around a trigger element. Shows on hover AND focus, hides on mouseleave/focusout/Esc; role="tooltip" wired via aria-describedby (preserving any existing one).',
    defaults: { placement: 'top' },
    slots: { default: 'The trigger element (button/link).' },
    example: '<aet-tooltip text="Save order (Ctrl+S)">\n  <aet-button>Save</aet-button>\n</aet-tooltip>',
    do: ['Use for supplementary hints and keyboard shortcuts.'],
    dont: ["Don't hide essential information or interactive content in a tooltip."],
  },
};

const LANGUAGES = [
  {
    id: 'glass', name: 'Glass',
    philosophy: 'Liquid Glass material: translucency, depth, premium restraint. Wins by impact.',
    whenToUse: 'Premium SaaS, dashboards that should impress, product showcases.',
    refusals: ['One contained effect only: no gradient/glow/colored shadow competing with content.', 'Never glass-on-glass until contrast dies; AA contrast is a Core requirement.'],
  },
  {
    id: 'fun', name: 'Fun',
    philosophy: 'Personality and expression: square, blocky shapes. Wins by emotion. Four modes: cartoon, editorial, geometric, pop.',
    whenToUse: 'Consumer products, brands with voice, anything that should feel alive.',
    refusals: ['Expressive, never childish.', 'Direct tone in critical flows (payments, errors, destructive actions).'],
    modes: ['cartoon', 'editorial', 'geometric', 'pop'],
  },
  {
    id: 'mdl', name: 'MDL',
    philosophy: 'Familiarity and productivity, inspired by current Material — never copied. Wins by habit.',
    whenToUse: 'Internal tools, dense productivity apps, users coming from Material ecosystems.',
    refusals: ['Inspired by Material, never copy its components/tokens.'],
  },
  {
    id: 'minimal', name: 'Minimal',
    philosophy: 'Essentiality, precision, monochrome timelessness. Wins by maturity.',
    whenToUse: 'Serious/professional tools, editorial content, long-lived products.',
    refusals: ['Monochrome: no decorative color.', 'No emptiness that removes information.'],
  },
];

const FUN_MODES = [
  { id: 'cartoon', description: 'Playful, bold, friendly. Only affects the Fun language.' },
  { id: 'editorial', description: 'Magazine-like, warm, typographic. Only affects the Fun language.' },
  { id: 'geometric', description: 'Sharp geometry, cool precision. Only affects the Fun language.' },
  { id: 'pop', description: 'Loud pop color and energy. Only affects the Fun language.' },
];

const USAGE_RULES = [
  'Use only components that exist in this manifest (23 aet-* tags + aet-tab). Never invent a component, attribute, variant or event — if it is not listed here, it does not exist.',
  'Install once: import the token CSS, the components CSS, then the JS that registers the elements (see install). Components are framework-agnostic Web Components; use them as plain HTML tags in any framework.',
  'Pick exactly one design language per product surface via data-aether-language="glass|fun|mdl|minimal" on <html> (or a subtree). Language is identity, not theme: data-aether-theme="dark|light" and data-aether-density="comfortable|compact" are orthogonal axes. data-aether-mode="cartoon|editorial|geometric|pop" only affects Fun.',
  'Same component, same API in every language. To change identity, change the language attribute — never fork a component per language and never restyle a component to imitate another language.',
  'Style your own layout with semantic tokens only: var(--aet-color-surface), var(--aet-color-text-muted), var(--aet-space-4), var(--aet-radius-lg)… Token names describe roles, not values.',
  'Never hard-code a hex/rgb color, radius, shadow or spacing where a semantic token exists. Never use global palette tokens (blue-500 style) in product CSS.',
  'Spacing is a closed 4px-based scale (--aet-space-1/2/3/4/6/8/12/16). There is no 13px step; if a layout needs one, the layout is wrong.',
  'Accessibility is part of the contract: WCAG 2.2 AA contrast, visible focus, state never communicated by color alone (color + icon + text), every form field gets a visible label, essential content never hidden in a tooltip.',
  'Respect prefers-reduced-motion; feedback motion is 120–200ms ease-out (--aet-duration-fast/normal). duration-slow (320ms) is only for large surfaces/dialogs.',
  'Form controls are form-associated: give them name + label and read values from FormData or host.value/host.checked. Listen for native input/change on the host.',
  'Prefer the documented pattern over custom markup: aet-table wraps a real <table>, aet-nav/aet-breadcrumb wrap real links, aet-select wraps real <option>s, toast() for notifications, aet-dialog show()/close() for modals.',
  'When unsure which component or token to use, query the AETHER MCP server (list_components, get_component, get_tokens, get_usage_rules) or read llms-full.txt instead of guessing.',
];

const ESSENTIAL_TOKENS = [
  ['--aet-color-bg', 'App background.'],
  ['--aet-color-surface', 'Card/panel surface.'],
  ['--aet-color-surface-raised', 'Raised surface (menus, dialogs).'],
  ['--aet-color-text', 'Primary text.'],
  ['--aet-color-text-muted', 'Secondary text.'],
  ['--aet-color-border', 'Default border.'],
  ['--aet-color-border-strong', 'Emphasized border.'],
  ['--aet-color-accent', 'Brand/action accent.'],
  ['--aet-color-accent-hover', 'Accent hover state.'],
  ['--aet-color-accent-active', 'Accent active/pressed state.'],
  ['--aet-color-accent-soft', 'Soft accent background.'],
  ['--aet-color-on-accent', 'Text/icon on accent.'],
  ['--aet-color-link', 'Link color.'],
  ['--aet-color-focus', 'Focus ring.'],
  ['--aet-color-success', 'Success state.'],
  ['--aet-color-success-soft', 'Soft success background.'],
  ['--aet-color-warning', 'Warning state.'],
  ['--aet-color-warning-soft', 'Soft warning background.'],
  ['--aet-color-danger', 'Danger/error state.'],
  ['--aet-color-danger-soft', 'Soft danger background.'],
  ['--aet-color-info', 'Info state.'],
  ['--aet-color-info-soft', 'Soft info background.'],
  ['--aet-color-input-bg', 'Form control background.'],
  ['--aet-color-overlay', 'Modal overlay scrim.'],
  ['--aet-space-1', '4px spacing step.'],
  ['--aet-space-2', '8px spacing step.'],
  ['--aet-space-3', '12px spacing step.'],
  ['--aet-space-4', '16px spacing step.'],
  ['--aet-space-6', '24px spacing step.'],
  ['--aet-space-8', '32px spacing step.'],
  ['--aet-space-12', '48px spacing step.'],
  ['--aet-space-16', '64px spacing step.'],
  ['--aet-radius-sm', 'Small corner radius (language-dependent).'],
  ['--aet-radius-md', 'Medium corner radius (language-dependent).'],
  ['--aet-radius-lg', 'Large corner radius (language-dependent).'],
  ['--aet-radius-pill', 'Pill radius.'],
  ['--aet-font-sans', 'UI font stack.'],
  ['--aet-font-mono', 'Monospace font stack.'],
  ['--aet-size-sm', 'Small text.'],
  ['--aet-size-md', 'Body text.'],
  ['--aet-size-lg', 'Large text.'],
  ['--aet-size-xl', 'Extra-large text.'],
  ['--aet-size-display', 'Display/headline text.'],
  ['--aet-shadow-sm', 'Small elevation shadow.'],
  ['--aet-shadow-md', 'Medium elevation shadow.'],
  ['--aet-shadow-card', 'Card elevation shadow.'],
  ['--aet-duration-fast', 'Fast feedback motion (120ms).'],
  ['--aet-duration-normal', 'Normal feedback motion (200ms).'],
  ['--aet-duration-slow', 'Large-surface motion only (320ms).'],
  ['--aet-ease-out', 'Standard easing.'],
  ['--aet-control-height-md', 'Default control height (density-aware).'],
];

/* ------------------------------------------------------------------ */
/* Montagem do manifesto                                               */
/* ------------------------------------------------------------------ */

const files = readdirSync(join(root, 'src/components'))
  .filter((f) => /^aet-[a-z-]+\.js$/.test(f))
  .sort();

const components = files.map((file) => {
  const tag = file.replace(/\.js$/, '');
  const curated = COMPONENTS[tag];
  if (!curated) throw new Error(`Sem curadoria para ${tag} em scripts/build-manifest.mjs`);
  const found = extract(read(`src/components/${file}`));

  const attrNames = [...found.attributes];
  for (const extra of curated.extraAttributes ?? []) {
    if (!attrNames.includes(extra)) attrNames.push(extra);
  }
  // aet-tabs: observedAttributes mistura host (selected/label) e filho
  // (label/disabled do aet-tab); disabled pertence ao filho.
  const ownAttrs = tag === 'aet-tabs'
    ? attrNames.filter((a) => a !== 'disabled')
    : attrNames;

  const enums = { ...found.enums, ...(curated.extraEnums ?? {}) };
  const attributes = ownAttrs.map((name) => {
    const attr = { name };
    if (enums[name]?.length) {
      attr.type = 'enum';
      attr.values = enums[name];
    } else if (BOOLEAN_ATTRS.has(name)) attr.type = 'boolean';
    else if (NUMBER_ATTRS.has(name)) attr.type = 'number';
    else attr.type = 'string';
    if (curated.defaults?.[name] !== undefined) attr.default = curated.defaults[name];
    if (ATTR_DESCRIPTIONS[name]) attr.description = ATTR_DESCRIPTIONS[name];
    return attr;
  });

  const variants = {};
  for (const attr of attributes) {
    if (attr.type === 'enum') variants[attr.name] = attr.values;
  }

  const eventNames = new Set([...found.events, ...Object.keys(curated.events ?? {})]);
  const events = [...eventNames].map((name) => ({
    name,
    ...(curated.events?.[name] ? { description: curated.events[name] } : {}),
  }));

  const slotNames = new Set([...found.slots].filter((s) => !s.includes('${')));
  for (const name of Object.keys(curated.slots ?? {})) slotNames.add(name);
  const slots = [...slotNames].map((name) => ({
    name,
    ...(curated.slots?.[name] ? { description: curated.slots[name] } : {}),
  }));

  const properties = [...new Set([
    ...found.properties, ...(curated.extraProperties ?? []),
  ])].sort();
  const methods = [...found.methods].sort();

  return {
    name: curated.name,
    tag,
    category: curated.category,
    description: curated.description,
    attributes,
    ...(Object.keys(variants).length ? { variants } : {}),
    ...(properties.length ? { properties } : {}),
    ...(methods.length ? { methods } : {}),
    ...(events.length ? { events } : {}),
    ...(slots.length ? { slots } : {}),
    ...(curated.childElement ? { childElement: curated.childElement } : {}),
    example: curated.example,
    do: curated.do,
    dont: curated.dont,
  };
});

const languageIds = Object.keys(tokens.language).filter((k) => !k.startsWith('$'));
const modeIds = Object.keys(tokens.mode).filter((k) => !k.startsWith('$'));
for (const lang of LANGUAGES) {
  if (!languageIds.includes(lang.id)) throw new Error(`Linguagem ${lang.id} fora dos tokens`);
}
for (const mode of FUN_MODES) {
  if (!modeIds.includes(mode.id)) throw new Error(`Modo ${mode.id} fora dos tokens`);
}

const manifest = {
  name: 'AETHER',
  package: pkg.name,
  version: pkg.version,
  description: 'One Core, four design languages (Glass, Fun, MDL, Minimal). 23 framework-agnostic aet-* Web Components + DTCG design tokens, WCAG 2.2 AA, zero runtime dependencies. Build by hand or with AI and get beautiful, consistent, standardized, easy results.',
  homepage: pkg.homepage,
  repository: 'https://github.com/leocalazans/aether',
  generatedBy: 'scripts/build-manifest.mjs — do not edit src/manifest.json by hand',
  install: {
    npm: 'npm install aether-ds',
    imports: [
      "import 'aether-ds/css';            // tokens (--aet-* custom properties)",
      "import 'aether-ds/components.css'; // component host/light-DOM styles",
      "import 'aether-ds';                // registers the aet-* elements",
    ],
    cdn: [
      '<link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/aether-ds@1/tokens/aether.css" />',
      '<link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/aether-ds@1/src/components.css" />',
      '<script type="module" src="https://cdn.jsdelivr.net/npm/aether-ds@1/src/index.js"></script>',
    ],
    axesExample: '<html data-aether-language="glass" data-aether-theme="dark" data-aether-density="comfortable">',
  },
  axes: {
    language: { attribute: 'data-aether-language', values: languageIds, default: 'glass' },
    mode: { attribute: 'data-aether-mode', values: modeIds, appliesTo: 'fun only' },
    theme: { attribute: 'data-aether-theme', values: ['dark', 'light'], default: 'dark' },
    density: { attribute: 'data-aether-density', values: ['comfortable', 'compact'], default: 'comfortable' },
  },
  languages: LANGUAGES,
  funModes: FUN_MODES,
  usageRules: USAGE_RULES,
  tokens: {
    source: 'tokens/aether.tokens.json (DTCG: $value/$type/$description — source of truth)',
    css: 'tokens/aether.css (generated; --aet-* custom properties, --aether-* legacy aliases)',
    levels: 'global (palette primitives, never use directly) → language/mode/density (semantic roles per axis) → components consume semantic tokens only',
    essential: ESSENTIAL_TOKENS.map(([cssVar, role]) => ({ cssVar, role })),
  },
  components,
};

writeFileSync(join(root, 'src/manifest.json'), `${JSON.stringify(manifest, null, 2)}\n`);

/* ------------------------------------------------------------------ */
/* llms.txt / llms-full.txt                                            */
/* ------------------------------------------------------------------ */

const RAW = 'https://raw.githubusercontent.com/leocalazans/aether/main';
const byCategory = {};
for (const c of components) (byCategory[c.category] ??= []).push(c);

const llmsTxt = `# AETHER

> One Core, four design languages — Glass (liquid material), Fun (square,
> expressive; modes cartoon/editorial/geometric/pop), MDL (familiar,
> Material-inspired, never copied) and Minimal (monochrome). 23
> framework-agnostic \`aet-*\` Web Components + DTCG design tokens, WCAG 2.2
> AA, zero runtime dependencies. Same component, same API in every language;
> identity changes via \`data-aether-language\`. Build by hand or with AI and
> get beautiful, consistent, standardized, easy results.

Install: \`npm install aether-ds\`, then import \`aether-ds/css\`,
\`aether-ds/components.css\` and \`aether-ds\` (registers the elements).
Set the language on \`<html data-aether-language="glass" data-aether-theme="dark">\`.
Use only components/attributes/variants that exist in the manifest — never
invent them. Style layout with semantic tokens (\`var(--aet-color-surface)\`,
\`var(--aet-space-4)\`); never hard-code hex where a token exists.

## For AI agents

- [llms-full.txt](${RAW}/llms-full.txt): complete docs in one file — install, languages, tokens, every component with copyable examples, do/don't and usage rules. Read this before generating UI.
- [Component manifest](${RAW}/src/manifest.json): machine-readable manifest of the 23 components (attributes, variants, events, slots, examples), languages/modes and usage rules.
- [MCP server](${RAW}/mcp/README.md): live tools for agents — list_components, get_component, list_languages, get_tokens, get_usage_rules (stdio, \`npx aether-ds-mcp\` once published; from a clone: \`node mcp/server.mjs\`).
- [Agent skill](${RAW}/skills/aether-ds/SKILL.md): installable skill teaching an agent when and how to use AETHER.
- [AGENTS.md](${RAW}/AGENTS.md): global usage rules for agents (and repo contract).

## Components

${Object.entries(byCategory).map(([cat, list]) =>
  `- ${cat}: ${list.map((c) => `\`${c.tag}\``).join(', ')}`).join('\n')}

## Languages

${LANGUAGES.map((l) => `- **${l.name}** (\`data-aether-language="${l.id}"\`): ${l.philosophy}`).join('\n')}
- Fun modes (\`data-aether-mode\`, Fun only): ${modeIds.join(', ')}.
- Orthogonal axes: \`data-aether-theme="dark|light"\`, \`data-aether-density="comfortable|compact"\`.

## Docs

- [Storybook](${pkg.homepage}storybook/): live examples of every component, variant and state, in all four languages.
- [README](${RAW}/README.md): installation, usage, axis attributes, token rules.
- [Design tokens (DTCG JSON)](${RAW}/tokens/aether.tokens.json): source of truth for every token ($value/$type/$description).
- [npm package](https://www.npmjs.com/package/aether-ds): \`aether-ds\`.
`;

function componentSection(c) {
  const lines = [`### ${c.tag} — ${c.name} (${c.category})`, '', c.description, ''];
  if (c.attributes.length) {
    lines.push('Attributes:');
    for (const a of c.attributes) {
      const bits = [`\`${a.name}\``, a.type];
      if (a.values) bits.push(`one of ${a.values.join(' | ')}`);
      if (a.default !== undefined) bits.push(`default ${JSON.stringify(a.default)}`);
      lines.push(`- ${bits.join(' — ')}${a.description ? `. ${a.description}` : ''}`);
    }
    lines.push('');
  }
  if (c.childElement) {
    lines.push(`Child element: \`<${c.childElement.tag}>\` — ${c.childElement.description} Attributes: ${c.childElement.attributes.map((a) => `\`${a}\``).join(', ')}.`, '');
  }
  if (c.properties?.length) lines.push(`Properties: ${c.properties.map((p) => `\`${p}\``).join(', ')}.`, '');
  if (c.methods?.length) lines.push(`Methods: ${c.methods.map((m) => `\`${m}()\``).join(', ')}.`, '');
  if (c.events?.length) {
    lines.push('Events:');
    for (const e of c.events) lines.push(`- \`${e.name}\`${e.description ? ` — ${e.description}` : ''}`);
    lines.push('');
  }
  if (c.slots?.length) {
    lines.push('Slots:');
    for (const s of c.slots) lines.push(`- \`${s.name}\`${s.description ? ` — ${s.description}` : ''}`);
    lines.push('');
  }
  lines.push('Example:', '', '```html', c.example, '```', '');
  lines.push('Do:', ...c.do.map((d) => `- ${d}`), '', "Don't:", ...c.dont.map((d) => `- ${d}`), '');
  return lines.join('\n');
}

const llmsFull = `# AETHER — complete documentation for AI agents

> One Core, four design languages (Glass, Fun, MDL, Minimal), 23
> framework-agnostic \`aet-*\` Web Components, DTCG design tokens, WCAG 2.2 AA,
> zero runtime dependencies. This file is generated by
> scripts/build-manifest.mjs from the component source + curated specs;
> the machine-readable twin is src/manifest.json. Live examples:
> ${pkg.homepage}

## Installation

\`\`\`bash
${manifest.install.npm}
\`\`\`

With a bundler:

\`\`\`js
${manifest.install.imports.join('\n')}
\`\`\`

CDN / plain HTML (no build step):

\`\`\`html
${manifest.install.cdn.join('\n')}
\`\`\`

Then pick the axes on \`<html>\` (or any subtree):

\`\`\`html
${manifest.install.axesExample}
  <body>
    <aet-button variant="primary">Save</aet-button>
  </body>
</html>
\`\`\`

## Axes (orthogonal — do not mix them)

| Attribute | Values | Notes |
|---|---|---|
| \`data-aether-language\` | ${languageIds.join(' · ')} | the visual philosophy (identity) |
| \`data-aether-mode\` | ${modeIds.join(' · ')} | only affects Fun |
| \`data-aether-theme\` | dark · light | orthogonal to language |
| \`data-aether-density\` | comfortable · compact | orthogonal to language |

Defaults with no attributes: glass + dark + comfortable.

## Design languages

${LANGUAGES.map((l) => `### ${l.name} (\`data-aether-language="${l.id}"\`)

${l.philosophy}

When to use: ${l.whenToUse}
${l.modes ? `\nModes (\`data-aether-mode\`): ${l.modes.join(', ')}.\n` : ''}
Refusals (hard rules of this language):
${l.refusals.map((r) => `- ${r}`).join('\n')}`).join('\n\n')}

### Fun modes

${FUN_MODES.map((m) => `- \`${m.id}\`: ${m.description}`).join('\n')}

## Usage rules (global — follow all of them)

${USAGE_RULES.map((r, i) => `${i + 1}. ${r}`).join('\n')}

## Tokens

Source of truth: \`tokens/aether.tokens.json\` (DTCG \`$value\`/\`$type\`/\`$description\`).
Generated CSS: \`tokens/aether.css\` — primary variables \`--aet-*\`
(\`--aether-*\` are legacy aliases). Levels: ${manifest.tokens.levels}.

Essential semantic tokens for your own layout CSS:

| CSS variable | Role |
|---|---|
${ESSENTIAL_TOKENS.map(([v, role]) => `| \`${v}\` | ${role} |`).join('\n')}

Golden rule: **no literal hex where a token exists.** Names describe roles,
not values — \`--aet-color-text-muted\`, never a palette name like blue-500.

## Components (23 + aet-tab)

${components.map(componentSection).join('\n')}
## MCP server

Agents with MCP support should query the live server instead of guessing:
tools \`list_components\`, \`get_component\`, \`list_languages\`, \`get_tokens\`,
\`get_usage_rules\`. Setup for Claude Code, Cursor and OpenCode:
${RAW}/mcp/README.md

## Links

- Storybook: ${pkg.homepage}storybook/
- Repository: https://github.com/leocalazans/aether
- npm: https://www.npmjs.com/package/aether-ds
- Manifest: ${RAW}/src/manifest.json
- Agent skill: ${RAW}/skills/aether-ds/SKILL.md
`;

writeFileSync(join(root, 'llms.txt'), llmsTxt);
writeFileSync(join(root, 'llms-full.txt'), llmsFull);

console.log(`manifest: ${components.length} components, ${languageIds.length} languages, ${modeIds.length} fun modes (v${pkg.version})`);
console.log('wrote src/manifest.json, llms.txt, llms-full.txt');
