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

  const booleans = new Set();
  // hasAttribute também testa presença de atributo com valor (alt, code…);
  // esses não são booleanos apesar do teste de presença.
  const presenceOnly = new Set(['alt', 'code', 'error', 'index', 'page-size', 'today', 'persist']);
  for (const m of source.matchAll(/(?:hasAttribute|toggleAttribute)\('([a-z-]+)'/g)) {
    if (!presenceOnly.has(m[1])) booleans.add(m[1]);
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
  return { attributes, booleans, events, slots, properties, methods, enums };
}

/* ------------------------------------------------------------------ */
/* Curadoria (EN — é a língua dos agentes que consomem)                */
/* ------------------------------------------------------------------ */

const BOOLEAN_ATTRS = new Set([
  'checked', 'disabled', 'required', 'readonly', 'multiple', 'loading',
  'dismissible', 'dot', 'elevated', 'interactive', 'open', 'persistent',
  'indeterminate', 'hide-value', 'striped', 'compact', 'removable', 'loop',
  'free', 'pressed', 'clickable', 'show-value', 'fade',
]);
const NUMBER_ATTRS = new Set([
  'total', 'current', 'max', 'min', 'step', 'rows', 'lines',
  'maxlength', 'minlength', 'duration', 'selected', 'index', 'autoplay',
  'first-day', 'max-size', 'page', 'page-size', 'zoom', 'lat', 'lng',
  'radius', 'stroke-width', 'length', 'level', 'context', 'steps',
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
  readonly: 'Read-only state: value is visible/selectable but not editable.',
  loading: 'Loading state: shows progress and blocks interaction.',
  open: 'Open/visible state; reflected as a property where applicable.',
  multiple: 'Allows selecting or opening more than one item/value.',
  dismissible: 'Shows a dismiss control that emits the close event.',
  indeterminate: 'Indeterminate/mixed state (neither fully on nor off).',
  removable: 'Shows a remove control for this item.',
  compact: 'Compact density/presentation for this component.',
  striped: 'Alternating row/item striping for scanning.',
  persistent: 'Prevents dismissal by backdrop/Escape; an explicit action is required.',
  elevated: 'Raises the surface elevation/shadow.',
  interactive: 'Interactive presentation (hover/focus emphasis); the real control stays inside.',
  dot: 'Shows a status dot next to the text.',
  loop: 'Loops back to the start after the last item.',
  autoplay: 'Auto-advance interval in milliseconds; 0/absent disables autoplay.',
  selected: 'Selected state or selected index, depending on the component.',
  expanded: 'Expanded/open state for this item.',
  collapsed: 'Collapsed side: start or end (absent = expanded).',
  collapsible: 'Allows collapsing/expanding this panel.',
  clickable: 'Makes the item activatable and emits the select event.',
  filterable: 'Enables filtering of the items/rows.',
  searchable: 'Enables search/filter input for the options.',
  external: 'Marks the link as external (icon + safe rel/target defaults).',
  fade: 'Shows edge fade affordances when content scrolls.',
  persist: 'localStorage key for persisting state across reloads (empty = default key).',
  visible: 'Visible state; reflected as a property where applicable.',
  pressed: 'Pressed/on state (aria-pressed).',
  'hide-value': 'Hides the numeric/text value readout.',
  'show-value': 'Shows the current value readout.',
  'show-values': 'Shows data values on the chart marks.',
  'show-counter': 'Shows the character counter (with maxlength).',
  'show-table': 'Shows the data table alternative for the visual.',
  'no-legend': 'Hides the legend.',
  'no-copy': 'Hides the copy button.',
  'no-strength': 'Hides the password strength meter.',
  'no-today': 'Hides the today shortcut/marker.',
  'line-numbers': 'Shows line numbers in the code block.',
  wrap: 'Wraps long lines instead of horizontal scrolling.',
  'change-on-select': 'Emits change on every intermediate selection, not only on confirm.',
  'empty-label': 'Text shown when there is no content/items.',
  'empty-text': 'Text shown when there is no data/content.',
  'overflow-label': 'Accessible label template for the overflow count (e.g. "{count} more").',
  'slide-label': 'Accessible label template for slides (e.g. "{index} of {total}").',
  'aria-label': 'Accessible name for the component/landmark.',
  locale: 'BCP-47 locale for Intl formatting (dates, numbers, names).',
  src: 'Source URL of the media/resource.',
  alt: 'Alternative text for the image/media.',
  poster: 'Poster image URL shown before playback.',
  href: 'Link destination URL.',
  target: 'Link target (e.g. _blank); pair with rel="noopener" for new tabs.',
  rel: 'Link rel tokens (e.g. noopener noreferrer).',
  hreflang: 'Language of the linked resource (BCP-47).',
  download: 'Download filename/behavior for the link or media.',
  crossorigin: 'CORS mode for the resource (anonymous/use-credentials).',
  referrerpolicy: 'Referrer policy for the resource request.',
  decoding: 'Image decoding hint (async/sync/auto).',
  srcset: 'Responsive image candidates (srcset syntax).',
  sizes: 'Responsive image sizes hint (sizes syntax).',
  'fallback-src': 'Fallback image URL used once if src fails.',
  'artwork-src': 'Artwork/cover image URL.',
  'artwork-alt': 'Alternative text for the artwork image.',
  'captions-src': 'Captions/subtitles track URL (WebVTT).',
  'captions-lang': 'Language of the captions track (BCP-47).',
  captions: 'Starts with captions/subtitles enabled.',
  typed: 'Allows typing the signature as text instead of drawing it.',
  current: 'Marks this as the current page/item (aria-current).',
  autocomplete: 'Native autocomplete token for the field.',
  inputmode: 'Virtual keyboard hint (numeric, email, search, …).',
  pattern: 'Validation pattern (regular expression) for the value.',
  maxlength: 'Maximum number of characters allowed.',
  minlength: 'Minimum number of characters required.',
  rows: 'Visible row count / page row count, depending on the component.',
  lines: 'Number of lines shown before truncation/expansion.',
  max: 'Maximum allowed value.',
  min: 'Minimum allowed value.',
  step: 'Increment/decrement step for value changes.',
  'max-size': 'Maximum accepted size (bytes for files, unless documented otherwise).',
  'first-day': 'First day of the week (0 = Sunday … 6 = Saturday).',
  index: 'Zero-based index of the current/active item.',
  total: 'Total number of items/pages/steps.',
  page: 'Current page (1-based).',
  'page-size': 'Items shown per page.',
  duration: 'Duration in milliseconds unless documented otherwise.',
  type: 'Type/mode of the control or visualization.',
  mode: 'Operating/presentation mode.',
  orientation: 'Orientation: horizontal or vertical.',
  placement: 'Overlay placement relative to the trigger.',
  side: 'Side the panel/overlay opens from.',
  position: 'Position of the element/overlay.',
  layout: 'Layout arrangement of the content.',
  width: 'Width (CSS length or number, depending on the component).',
  height: 'Height (CSS length or number, depending on the component).',
  ratio: 'Aspect ratio (e.g. 16/9) for the media/frame.',
  aspect: 'Aspect ratio for the media/frame.',
  fit: 'Object-fit behavior for the media (cover/contain/…).',
  radius: 'Corner radius / circle radius, depending on the component.',
  'stroke-width': 'Stroke width for the graphic.',
  zoom: 'Map zoom level.',
  lat: 'Latitude of the map center/marker.',
  lng: 'Longitude of the map center/marker.',
  unit: 'Unit suffix shown with values (e.g. %, kg, R$).',
  separator: 'Separator text between values/segments.',
  options: 'Options data (JSON) or option list configuration.',
  data: 'Data payload (JSON) for the visualization/list.',
  items: 'Items data (JSON) for the component.',
  tasks: 'Tasks data (JSON) for the schedule/board.',
  users: 'Users data (JSON) for mentions/assignment.',
  steps: 'Number of steps or steps data, depending on the component.',
  length: 'Number of characters/segments expected.',
  level: 'Heading level or severity/zoom level, depending on the component.',
  context: 'Number of context lines shown around changes.',
  code: 'Source code text to display.',
  language: 'Code/content language identifier (e.g. js, pt-BR).',
  palette: 'Color palette/swatches configuration.',
  instructions: 'Instructions text announced/shown for keyboard use.',
  'card-instructions': 'Screen-reader instructions for moving cards by keyboard.',
  shortcut: 'Keyboard shortcut that toggles/opens the component (e.g. mod+k).',
  trigger: 'Trigger configuration/selector for the overlay.',
  selection: 'Selection mode (none/single/multiple).',
  trend: 'Trend direction for the delta (up/down/flat).',
  delta: 'Change/delta text shown next to the value.',
  caption: 'Caption text for the media/figure.',
  initials: 'Initials shown when there is no image.',
  artist: 'Artist/author name shown with the media.',
  'file-name': 'File name shown/downloaded for the resource.',
  'default-value': 'Initial value used before user interaction.',
  'key-field': 'Field name used as the stable key for rows/items.',
  accept: 'Accepted file types (accept syntax) for uploads.',
  for: 'Id of the control this label/field is associated with.',
  as: 'Semantic element/tag to render as.',
  text: 'Text content shown by the component.',
  today: 'ISO date considered "today" (defaults to the real today).',
  'new-text': 'Text of the new/after version.',
  'old-text': 'Text of the old/before version.',
  'filter-placeholder': 'Placeholder text for the filter input.',
  'typed-placeholder': 'Placeholder text for the typed input.',
  'strength-labels': 'Labels for each strength level, in order.',
};

function describeAttribute(name) {
  if (ATTR_DESCRIPTIONS[name]) return ATTR_DESCRIPTIONS[name];
  if (name.endsWith('-label')) {
    const subject = name.slice(0, -'-label'.length).replaceAll('-', ' ');
    return `Custom label for the ${subject} action/state (localization).`;
  }
  if (name.endsWith('-text')) {
    const subject = name.slice(0, -'-text'.length).replaceAll('-', ' ');
    return `Text shown for the ${subject} state/content.`;
  }
  if (name.endsWith('-placeholder')) {
    const subject = name.slice(0, -'-placeholder'.length).replaceAll('-', ' ');
    return `Placeholder text for the ${subject} input.`;
  }
  return `Sets the ${name.replaceAll('-', ' ')} option for this component.`;
}

const COMPONENTS = {
  'aet-accordion': {
    name: 'Accordion', category: 'layout',
    description: 'APG accordion: children are <aet-accordion-item label="…"> panels whose headers are buttons (aria-expanded/aria-controls) controlling role="region" panels. Without `multiple`, opening one item closes the others. ArrowUp/ArrowDown move between headers, Home/End jump to the ends.',
    childElement: {
      tag: 'aet-accordion-item',
      description: 'One collapsible panel inside aet-accordion; its default slot is the panel content.',
      attributes: ['label', 'expanded', 'disabled'],
    },
    childAttributes: ['expanded', 'disabled'],
    childProperties: ['expanded'],
    events: { 'aet-toggle': 'detail { index, expanded } when an item opens or closes.' },
    slots: { default: '<aet-accordion-item> panels.' },
    example: '<aet-accordion label="Service details">\n  <aet-accordion-item label="Engine" expanded>Oil and filter replaced.</aet-accordion-item>\n  <aet-accordion-item label="Brakes">Pads at 40% — recheck in 5,000 km.</aet-accordion-item>\n</aet-accordion>',
    do: ['Keep item labels short and scannable; expand the item users need first.', 'Add `multiple` only when comparing sections side by side matters.'],
    dont: ["Don't hide essential content or required form fields inside a collapsed item.", "Don't use an accordion as page navigation — use aet-nav or aet-tabs."],
  },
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
  'aet-avatar-group': {
    name: 'Avatar Group', category: 'data',
    description: 'Overlapping stack of <aet-avatar> children (role="group" with `label`). Beyond `max`, extra avatars hide behind a "+N" overflow badge whose aria-label comes from `overflow-label` ("{count} more" by default). Group `size` applies to avatars that do not declare their own.',
    extraEnums: { size: ['sm', 'md', 'lg'] },
    slots: { default: '<aet-avatar> children.' },
    example: '<aet-avatar-group max="3" size="sm" label="Workshop team">\n  <aet-avatar name="Ana Souza"></aet-avatar>\n  <aet-avatar name="Bruno Lima"></aet-avatar>\n  <aet-avatar name="Carla Reis"></aet-avatar>\n  <aet-avatar name="Diego Melo"></aet-avatar>\n</aet-avatar-group>',
    do: ['Always set `label` naming the group, and `name` on every avatar.', 'Set `max` so the stack never overflows its container.'],
    dont: ["Don't rely on the stack alone to identify people — pair it with names in text when identity matters.", "Don't put interactive elements inside the group; link the whole group instead."],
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
  'aet-banner': {
    name: 'Banner', category: 'feedback',
    description: 'Page/section-level notice strip above the content — wider and more persistent than aet-alert. `danger` renders role="alert", other variants role="status". `dismissible` shows a close button emitting a cancelable `aet-close`; the banner removes itself unless preventDefault() is called.',
    defaults: { variant: 'info' },
    events: { 'aet-close': 'Fired on dismiss; detail { variant }. preventDefault() keeps the banner.' },
    slots: { default: 'Message content.', action: 'Optional action (usually aet-button).' },
    example: '<aet-banner variant="warning" title="Scheduled maintenance" dismissible>\n  The shop closes early on Friday.\n  <aet-button slot="action" variant="secondary">See hours</aet-button>\n</aet-banner>',
    do: ['Reserve banners for page-wide state (maintenance, plan limits, outages).', 'Give one clear action in the action slot when the user can resolve it.'],
    dont: ["Don't use a banner for a local form error — use aet-alert or the field error.", "Don't stack several banners; merge them or pick the most important."],
  },
  'aet-bottom-navigation': {
    name: 'Bottom Navigation', category: 'navigation',
    description: 'Mobile bottom navigation bar. Children are real light-DOM <a> links (or <button>s) with touch-sized targets; mark the current destination with aria-current="page". Clicking emits `aet-change` without canceling navigation.',
    events: { 'aet-change': 'detail { index, href } on item click; navigation is not prevented.' },
    slots: { default: 'Real <a> links (icon + text label), aria-current="page" on the current one.' },
    example: '<aet-bottom-navigation label="Main">\n  <a href="/" aria-current="page"><span aria-hidden="true">⌂</span>Home</a>\n  <a href="/orders"><span aria-hidden="true">▤</span>Orders</a>\n  <a href="/customers"><span aria-hidden="true">☺</span>Customers</a>\n</aet-bottom-navigation>',
    do: ['Keep 3–5 top-level destinations, each with a visible text label next to the icon.', 'Set `label` and aria-current="page" so the landmark and current item are announced.'],
    dont: ["Don't use it as the only navigation on desktop layouts — pair with aet-nav.", "Don't put actions like Save here; it is navigation, not a toolbar."],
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
  'aet-calendar': {
    name: 'Calendar', category: 'data',
    description: 'APG monthly calendar (role="grid"), form-associated. `value`/`min`/`max` are ISO dates (YYYY-MM-DD); month and weekday names come from Intl in `locale` (default: document lang). Keyboard: arrows move by day/week, Home/End week bounds, PageUp/PageDown month (Shift = year).',
    defaults: { 'first-day': 0 },
    attrTypes: { value: 'string', min: 'string', max: 'string' },
    extraProperties: ['name', 'required', 'disabled', 'form'],
    events: {
      'aet-change': 'detail { value } with the ISO date when a day is selected.',
      input: 'Native, composed; host.value already synced.',
      change: 'Native, composed; host.value already synced.',
    },
    example: '<aet-calendar label="Service date" name="date" value="2026-12-23" min="2026-12-01" locale="en-US"></aet-calendar>',
    do: ['Use min/max to block unbookable dates instead of validating after selection.', 'Set `locale`/`first-day` to match the user, not the server.'],
    dont: ["Don't use the full calendar when a typed date is faster — that is aet-date-picker.", "Don't pass localized date strings as value; it is always ISO."],
  },
  'aet-card': {
    name: 'Card', category: 'layout',
    description: 'Surface container with header/footer slots. `elevated` raises the shadow; `interactive` highlights on hover/focus-within for cards containing a link/button.',
    slots: { header: 'Card title area.', default: 'Card body.', footer: 'Actions area.' },
    example: '<aet-card elevated>\n  <h3 slot="header">Order #42</h3>\n  <p>Brake service — due Friday.</p>\n  <div slot="footer"><aet-button variant="secondary">Open</aet-button></div>\n</aet-card>',
    do: ['Put the clickable element inside the card; the card itself is not a button.'],
    dont: ["Don't nest cards inside cards to fake layout — use spacing tokens."],
  },
  'aet-carousel': {
    name: 'Carousel', category: 'data',
    description: 'APG carousel (role="region", aria-roledescription="carousel"): light-DOM children are slides, labeled "N of M" via `slide-label`. Previous/next buttons, dot navigation and ArrowLeft/ArrowRight when focused; goTo()/next()/previous() and the `index` property drive it. No autoplay by default; `autoplay` (ms) pauses on hover/focus and never starts under prefers-reduced-motion.',
    defaults: { index: 0 },
    events: { 'aet-change': 'detail { index } when the visible slide changes.' },
    slots: { default: 'Slide elements (e.g. <figure> with img + figcaption).' },
    example: '<aet-carousel label="Vehicle photos">\n  <figure><img src="/photos/front.jpg" alt="Front of the car"></figure>\n  <figure><img src="/photos/engine.jpg" alt="Engine bay"></figure>\n</aet-carousel>',
    do: ['Give every slide real alt text/caption and the carousel a `label`.', 'Keep the slide count small; the first slide must carry the key content.'],
    dont: ["Don't enable autoplay for content users must read or compare.", "Don't hide essential information in later slides nobody reaches."],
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
  'aet-chip': {
    name: 'Chip', category: 'forms',
    description: 'Interactive filter/option chip: a toggle button — clicking flips `selected` (aria-pressed) and emits `aet-change`. `removable` adds a separate × button emitting a cancelable `aet-remove` (the chip removes itself unless prevented). Optional icon in the "icon" slot; `value` defaults to the text content.',
    defaults: { variant: 'neutral' },
    attrTypes: { selected: 'boolean', value: 'string' },
    events: {
      'aet-change': 'detail { value, selected } after toggling.',
      'aet-remove': 'detail { value }; cancelable — preventDefault() keeps the chip.',
    },
    slots: { icon: 'Optional leading icon.', default: 'Chip label.' },
    example: '<aet-chip variant="accent" value="abs" selected>ABS</aet-chip>\n<aet-chip value="airbag" removable>Airbag</aet-chip>',
    do: ['Use chips for toggleable filters/options and reflect the state in results immediately.', 'Keep labels to one or two words.'],
    dont: ["Don't use a chip as a static status — that is aet-badge; classification labels are aet-tag.", "Don't make the whole chip removable-only; selection and removal are separate targets."],
  },
  'aet-combobox': {
    name: 'Combobox', category: 'forms',
    description: 'APG autocomplete, form-associated: text input (role="combobox") filtering a listbox from light-DOM <option> children or the `options` property ([{ value, label, disabled }]). ArrowUp/ArrowDown navigate, Enter selects, Esc closes. Submitted value is the chosen option value; free text only counts with the `free` attribute.',
    attrTypes: { value: 'string' },
    extraProperties: ['name', 'required', 'disabled', 'form'],
    events: {
      'aet-change': 'detail { value, label } when an option is selected.',
      input: 'Native, composed; host.value already synced.',
      change: 'Native, composed; host.value already synced.',
    },
    example: '<aet-combobox label="Part" name="part" placeholder="Type to search" empty-label="No parts found">\n  <option value="pads">Brake pads</option>\n  <option value="disc">Brake disc</option>\n  <option value="filter">Oil filter</option>\n</aet-combobox>',
    do: ['Use it when the option list is long enough to need filtering; set empty-label for the no-results state.', 'Keep option values stable ids and labels human-readable.'],
    dont: ["Don't use a combobox for 2–5 options — aet-select or aet-radio is faster.", "Don't enable `free` when the value must match a known record."],
  },
  'aet-command-palette': {
    name: 'Command Palette', category: 'actions',
    description: 'Modal command palette on the native <dialog>: filterable combobox + listbox over light-DOM <button>/<a> children (value attribute + optional data-keywords for search synonyms). ArrowUp/ArrowDown/Home/End navigate, Enter runs and emits `aet-select`, Esc closes. show()/close()/toggle(); `shortcut="mod+k"` is opt-in and opens it with Ctrl/Cmd+K globally.',
    excludeEvents: ['close'],
    events: {
      'aet-select': 'detail { value, label } when a command is chosen.',
      'aet-open': 'Fired when the palette opens.',
      'aet-close': 'Fired when the palette closes.',
    },
    slots: { default: 'Command <button value="…"> or <a href="…"> children, optionally with data-keywords.' },
    example: '<aet-command-palette id="palette" label="Commands" placeholder="Type a command" shortcut="mod+k" empty-label="Nothing found">\n  <button value="new-order" data-keywords="create order">New order</button>\n  <button value="stock">Stock</button>\n</aet-command-palette>\n<script type="module">\n  document.querySelector("#palette").show();\n</script>',
    do: ['Add data-keywords synonyms so commands are findable by the words users type.', 'Keep every command also reachable from visible UI; the palette is a shortcut, not the only path.'],
    dont: ["Don't enable the global shortcut if the host app already uses Ctrl/Cmd+K.", "Don't put destructive commands in the palette without a confirmation step."],
  },
  'aet-date-picker': {
    name: 'Date Picker', category: 'forms',
    description: 'Form-associated date field: text input (accepts ISO or the locale format, e.g. DD/MM/YYYY) plus a button opening an aet-calendar panel. Esc closes and returns focus; selecting a day closes and emits `aet-change` with the ISO value. Supports hint/error/required and min/max.',
    attrTypes: { value: 'string', min: 'string', max: 'string' },
    extraProperties: ['name', 'required', 'disabled', 'form'],
    events: {
      'aet-change': 'detail { value } with the ISO date (YYYY-MM-DD).',
      input: 'Native, composed; host.value already synced.',
      change: 'Native, composed; host.value already synced.',
    },
    example: '<aet-date-picker label="Delivery date" name="delivery" value="2026-12-23" locale="en-US" required></aet-date-picker>',
    do: ['Use it for form dates where typing is as valid as picking; constrain with min/max.', 'Keep `value` in ISO even though the field displays the locale format.'],
    dont: ["Don't use it to browse availability across a month — show aet-calendar inline.", "Don't invent a mask attribute; parsing follows `locale`."],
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
  'aet-drawer': {
    name: 'Drawer', category: 'layout',
    description: 'Sliding modal panel on the native <dialog> (same contract as aet-dialog): show()/close(returnValue), `open` attribute, Esc closes, backdrop click closes unless `persistent`, any child with data-close closes, focus returns to the opener. `side` chooses the edge it slides from.',
    defaults: { side: 'right' },
    events: {
      'aet-open': 'Fired when the drawer opens.',
      close: 'Fired when it closes; detail { returnValue }.',
    },
    slots: { header: 'Drawer title.', default: 'Drawer body.', footer: 'Actions.' },
    example: '<aet-drawer id="filters" label="Filters" side="right">\n  <h2 slot="header">Filters</h2>\n  <p>Filter controls…</p>\n  <div slot="footer"><aet-button variant="primary" data-close>Apply</aet-button></div>\n</aet-drawer>\n<script type="module">\n  document.querySelector("#filters").show();\n</script>',
    do: ['Use a drawer for secondary tasks (filters, details) that keep page context visible.', 'Always set `label` and a visible header.'],
    dont: ["Don't put a full multi-step flow inside a drawer — give it a page.", "Don't use `persistent` unless closing would lose work."],
  },
  'aet-dropdown-menu': {
    name: 'Dropdown Menu', category: 'navigation',
    description: 'APG dropdown menu: the trigger (slot="trigger") gets aria-haspopup="menu"/aria-expanded; click or ArrowDown opens focusing the first item, ArrowUp the last; Esc/Tab close returning focus. Items follow the aet-menu contract (light-DOM <button>/<a>/<hr> children); selecting emits `aet-select` and closes.',
    defaults: { placement: 'bottom-start' },
    events: {
      'aet-select': 'detail { value, label, index } when an item is chosen.',
      'aet-open': 'Fired when the menu opens.',
      'aet-close': 'Fired when the menu closes.',
    },
    slots: { trigger: 'The trigger element (usually aet-button).', default: 'Menu items: <button value="…">, <a href="…">, <hr> separators.' },
    example: '<aet-dropdown-menu label="Order actions">\n  <aet-button slot="trigger" variant="secondary">Actions ▾</aet-button>\n  <button value="edit">Edit</button>\n  <button value="print">Print</button>\n  <hr>\n  <button value="delete">Delete</button>\n</aet-dropdown-menu>',
    do: ['Group overflow/secondary actions here; keep the primary action visible outside.', 'Mark destructive items clearly and confirm after selection.'],
    dont: ["Don't hide the only path to a primary task inside a dropdown.", "Don't build form controls inside the menu — it is actions only (use aet-popover)."],
  },
  'aet-empty-state': {
    name: 'Empty State', category: 'feedback',
    description: 'Empty-list placeholder: title, description (attribute or default slot), optional icon and action slots. Always offer the next step.',
    slots: { icon: 'Optional illustration/icon.', default: 'Description (overrides the description attribute).', action: 'Call to action (usually aet-button).' },
    example: '<aet-empty-state title="No orders yet" description="Create the first work order to get started.">\n  <aet-button slot="action" variant="primary">New order</aet-button>\n</aet-empty-state>',
    do: ['Explain why it is empty and give one clear action.'],
    dont: ["Don't show an empty state while data is still loading — use aet-skeleton."],
  },
  'aet-file-upload': {
    name: 'File Upload', category: 'forms',
    description: 'Drag-and-drop + browse upload over a hidden native file input, form-associated (files submitted via FormData). Lists chosen files with sizes and remove buttons; `accept` filters types, `multiple` allows several, `max-size` (bytes) rejects oversized files with `too-large-label`. UI texts: drop-label, browse-label, remove-label.',
    extraProperties: ['name', 'required', 'disabled', 'form'],
    events: {
      'aet-change': 'detail { files } whenever the file list changes.',
      input: 'Native, composed; host.files already synced.',
      change: 'Native, composed; host.files already synced.',
    },
    example: '<aet-file-upload label="Vehicle photos" name="photos" accept="image/*" multiple max-size="5242880" hint="Up to 5 MB per photo."></aet-file-upload>',
    do: ['State accepted types and size limits in `hint` before the user picks a file.', 'Set `accept` and `max-size` to what the server really accepts.'],
    dont: ["Don't rely on client validation alone — re-check type/size on the server.", "Don't use it for a single avatar with cropping; that needs a dedicated flow."],
  },
  'aet-icon-button': {
    name: 'Icon Button', category: 'actions',
    description: 'Icon-only button. `label` is required — it becomes the aria-label, since an icon alone has no accessible name. Presence of `pressed` makes it a toggle (aria-pressed) emitting `aet-change`; `loading` shows a spinner and blocks clicks. Form-associated like aet-button: type="submit|reset" works, name/value submit.',
    defaults: { variant: 'primary', size: 'md', type: 'button' },
    extraEnums: { type: ['button', 'submit', 'reset'] },
    attrTypes: { value: 'string' },
    extraAttributes: ['name', 'value'],
    extraProperties: ['disabled'],
    events: {
      click: 'Native click on the host (suppressed while disabled/loading).',
      'aet-change': 'detail { pressed } when a toggle (pressed attribute present) flips.',
    },
    slots: { default: 'The icon (glyph/SVG, decorative).' },
    example: '<aet-icon-button label="Close" variant="ghost">✕</aet-icon-button>\n<aet-icon-button label="Favorite" variant="secondary" pressed>★</aet-icon-button>',
    do: ['Always pass a specific `label` ("Delete order", not "Button").', 'Pair with aet-tooltip when the icon meaning is not universal.'],
    dont: ["Don't use an icon button for a primary call to action — use aet-button with text.", "Don't toggle `pressed` from outside without syncing the state it represents."],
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
  'aet-kbd': {
    name: 'Kbd', category: 'data',
    description: 'Keyboard key cap in running text. Content is real text read as-is; combine several aet-kbd with "+" outside the component to write a shortcut.',
    defaults: { size: 'md' },
    extraEnums: { size: ['sm', 'md', 'lg'] },
    slots: { default: 'Key name (e.g. Ctrl, K, Esc).' },
    example: '<p>Press <aet-kbd>Ctrl</aet-kbd> + <aet-kbd>K</aet-kbd> to open the command palette.</p>',
    do: ['Write the key names users see on their keyboard (Ctrl/⌘ per platform).', 'Keep the shortcut also documented in text for touch users.'],
    dont: ["Don't put a whole shortcut inside one aet-kbd.", "Don't make aet-kbd clickable — it is text, not a button."],
  },
  'aet-list': {
    name: 'List', category: 'data',
    description: 'Semantic list (role="list"/"listitem") of <aet-list-item> children. An item with `href` becomes a link; with `interactive` it becomes a button emitting `aet-select` on the host. Items support label/description plus leading/trailing slots.',
    defaults: { variant: 'divided' },
    childElement: {
      tag: 'aet-list-item',
      description: 'One row inside aet-list; leading/trailing slots belong to the item.',
      attributes: ['label', 'description', 'href', 'interactive', 'disabled', 'value'],
    },
    childAttributes: ['description', 'href', 'interactive', 'disabled', 'value'],
    childProperties: ['value'],
    events: { 'aet-select': 'detail { index, value } when an interactive item is activated.' },
    slots: {
      default: '<aet-list-item> rows.',
      leading: 'Item slot: leading icon/avatar.',
      trailing: 'Item slot: trailing badge/value.',
    },
    example: '<aet-list variant="divided" label="Parts">\n  <aet-list-item label="Brake pads" description="Front set">\n    <aet-badge slot="trailing" variant="success">In stock</aet-badge>\n  </aet-list-item>\n  <aet-list-item label="Oil filter" href="/parts/filter"></aet-list-item>\n</aet-list>',
    do: ['Use href items for navigation and interactive items for in-page selection — not both.', 'Put status text in the trailing slot as a badge, not color alone.'],
    dont: ["Don't fake tabular data with a list — use aet-table with a real <table>.", "Don't nest interactive controls inside an interactive/href item."],
  },
  'aet-menu': {
    name: 'Menu', category: 'navigation',
    description: 'APG menu (role="menu"/"menuitem", <hr> as separator) over light-DOM <button>/<a> children: roving tabindex, ArrowUp/ArrowDown, Home/End and letter typeahead. Click/Enter emits `aet-select`. It is the base of aet-dropdown-menu and can be used standalone.',
    events: { 'aet-select': 'detail { value, label, index } when an item is chosen.' },
    slots: { default: 'Menu items: <button value="…">, <a href="…">, <hr> separators.' },
    example: '<aet-menu label="Order actions">\n  <button value="edit">Edit</button>\n  <a href="/orders/42/print">Print</a>\n  <hr>\n  <button value="delete" disabled>Delete</button>\n</aet-menu>',
    do: ['Keep items as verbs (Edit, Print, Delete) with stable value ids.', 'Disable unavailable items instead of removing them when context matters.'],
    dont: ["Don't use a menu for site navigation — use aet-nav with real links.", "Don't put form fields or long text inside menu items."],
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
  'aet-number-input': {
    name: 'Number Input', category: 'forms',
    description: 'Form-associated numeric field with −/+ step buttons (own aria-labels, out of the tab order — keyboard uses native ArrowUp/ArrowDown in the field). Values outside min/max are clamped on change; host.valueAsNumber gives the numeric value. Native input/change reach the host.',
    defaults: { step: 1 },
    extraProperties: ['name', 'required', 'disabled', 'form'],
    events: { input: 'Native, composed; host.value already synced.', change: 'Native, composed; host.value already synced.' },
    example: '<aet-number-input label="Quantity" name="qty" value="1" min="0" max="99" step="1"></aet-number-input>',
    do: ['Set min/max/step to the real domain (stock, seats) so clamping teaches the limit.', 'Use hint for the unit when it is not obvious ("in kg").'],
    dont: ["Don't use it for codes, phone numbers or anything with leading zeros — use aet-input.", "Don't use it for a rough range preference — that is aet-slider."],
  },
  'aet-pagination': {
    name: 'Pagination', category: 'navigation',
    description: 'Page selector: `total` pages, `current` page (1-based). Clicking emits `aet-page-change` and updates `current`; fetching data is the caller\'s job. Long ranges collapse with ellipses.',
    events: { 'aet-page-change': 'detail { page } (1-based).' },
    example: '<aet-pagination total="12" current="3" label="Orders pages"></aet-pagination>',
    do: ['Listen to aet-page-change and load that page; keep `current` in sync with the URL/state.'],
    dont: ["Don't expect the component to navigate or fetch by itself."],
  },
  'aet-popover': {
    name: 'Popover', category: 'layout',
    description: 'Non-modal floating panel: trigger (slot="trigger") gets aria-haspopup/aria-expanded, panel is role="dialog" named by `label`; Esc closes returning focus, outside click closes. `trigger` chooses click/hover/focus activation; show()/close()/toggle() are public.',
    defaults: { placement: 'bottom', trigger: 'click' },
    events: {
      'aet-open': 'Fired when the popover opens.',
      'aet-close': 'Fired when the popover closes.',
    },
    slots: { trigger: 'The trigger element (usually aet-button).', default: 'Panel content.' },
    example: '<aet-popover label="Estimate details" placement="bottom">\n  <aet-button slot="trigger" variant="secondary">Details</aet-button>\n  <p>Labor 2h + parts. Taxes included.</p>\n</aet-popover>',
    do: ['Use popovers for supplementary detail/actions next to their trigger.', 'Prefer trigger="click" so touch and keyboard users get the same behavior.'],
    dont: ["Don't hide essential content or the only path to a task in a popover.", "Don't use a popover for a modal decision — use aet-dialog."],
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
  'aet-rating': {
    name: 'Rating', category: 'forms',
    description: 'Star rating: role="radiogroup" of radios with roving tabindex (arrows/Home/End, APG pattern), form-associated. `readonly` displays without interaction; `value-label` ("{value} of {max}") customizes the accessible text. Emits `aet-change` plus native input/change.',
    defaults: { max: 5, size: 'md' },
    extraEnums: { size: ['sm', 'md', 'lg'] },
    extraProperties: ['name', 'required', 'disabled', 'form'],
    events: {
      'aet-change': 'detail { value } with the chosen rating.',
      input: 'Native, composed; host.value already synced.',
      change: 'Native, composed; host.value already synced.',
    },
    example: '<aet-rating label="Service rating" name="rating" value="4" max="5"></aet-rating>\n<aet-rating label="Average rating" value="4" readonly></aet-rating>',
    do: ['Use readonly to display an average and interactive only when collecting a score.', 'Keep max at 5 unless the domain really uses another scale.'],
    dont: ["Don't use stars for precise numeric input — use aet-number-input.", "Don't show a rating without the count/context that makes it meaningful."],
  },
  'aet-segmented-control': {
    name: 'Segmented Control', category: 'forms',
    description: 'Single-choice segmented pill: light-DOM <button value="…"> children become role="radio" in a radiogroup with roving tabindex (ArrowLeft/ArrowRight/Home/End). Form-associated; emits `aet-change` plus native input/change.',
    defaults: { size: 'md' },
    attrTypes: { value: 'string' },
    extraProperties: ['name', 'required', 'disabled', 'form'],
    events: {
      'aet-change': 'detail { value } with the selected segment value.',
      input: 'Native, composed; host.value already synced.',
      change: 'Native, composed; host.value already synced.',
    },
    slots: { default: '<button value="…"> segments.' },
    example: '<aet-segmented-control label="Period" name="period" value="month">\n  <button value="day">Day</button>\n  <button value="month">Month</button>\n  <button value="year">Year</button>\n</aet-segmented-control>',
    do: ['Use for 2–5 mutually exclusive views/periods with short labels.', 'Preselect the current value so the control always shows a state.'],
    dont: ["Don't use it for multi-select — that is aet-toggle-group with multiple.", "Don't cram long labels or many segments; switch to aet-select."],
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
  'aet-slider': {
    name: 'Slider', category: 'forms',
    description: 'Form-associated slider over the native <input type="range"> (keyboard arrows/Home/End/PageUp/PageDown for free). `show-value` displays the value in an <output>; `unit` is appended to the value and aria-valuetext. Native input/change reach the host.',
    defaults: { min: 0, max: 100, step: 1 },
    extraProperties: ['name', 'required', 'disabled', 'form'],
    events: { input: 'Native, composed; host.value already synced.', change: 'Native, composed; host.value already synced.' },
    example: '<aet-slider label="Discount" name="discount" value="10" min="0" max="50" step="5" unit="%" show-value></aet-slider>',
    do: ['Show the value (show-value + unit) whenever the exact number matters.', 'Pick step to match meaningful increments, not pixel precision.'],
    dont: ["Don't use a slider when users must type an exact value — use aet-number-input.", "Don't use it for a binary on/off — that is aet-switch."],
  },
  'aet-spinner': {
    name: 'Spinner', category: 'feedback',
    description: 'Indeterminate loading indicator: role="status" with aria-label from `label` (the text is what screen readers announce; the spin is decorative). Under prefers-reduced-motion the animation stops and the status is still announced.',
    defaults: { size: 'md', variant: 'accent' },
    example: '<aet-spinner label="Loading orders"></aet-spinner>',
    do: ['Always pass a specific `label` ("Loading orders", not just "Loading").', 'Replace the spinner with content, aet-empty-state or aet-alert when loading ends.'],
    dont: ["Don't use a spinner for a known fraction — use aet-progress.", "Don't leave a spinner running without a timeout/error path."],
  },
  'aet-stat': {
    name: 'Stat', category: 'data',
    description: 'Headline number (KPI): `label` + `value`, optional `delta` with `trend` (up|down|flat). Trend is never color/arrow alone — the delta carries text and the aria-label summarizes "label: value, delta (trend)". Default slot replaces the description; "icon" slot sits next to the label.',
    attrTypes: { value: 'string' },
    slots: { icon: 'Optional icon next to the label.', default: 'Description (overrides the description attribute).' },
    example: '<aet-stat label="Orders this month" value="128" delta="+12%" trend="up" description="vs. last month"></aet-stat>',
    do: ['Always give the comparison context (description) behind a delta.', 'Format value/delta as display strings with units ("R$ 4.2k", "+12%").'],
    dont: ["Don't color a delta good/bad by trend alone — up is not always good (costs, errors).", "Don't stack stats without labels; each number needs its name."],
  },
  'aet-stepper': {
    name: 'Stepper', category: 'layout',
    description: 'Step indicator (role="list"/"listitem", aria-current="step" on the current step): children are <aet-step label="…" state="complete|current|upcoming|error" description="…">. State is never color alone (icon + screen-reader text). With `clickable`, steps become buttons emitting `aet-step-select`.',
    defaults: { orientation: 'horizontal' },
    childElement: {
      tag: 'aet-step',
      description: 'One step inside aet-stepper; state is complete|current|upcoming|error (default upcoming).',
      attributes: ['label', 'description', 'state', 'disabled'],
    },
    childAttributes: ['description', 'state', 'disabled'],
    childProperties: ['state'],
    events: { 'aet-step-select': 'detail { index, label } when a clickable step is activated.' },
    slots: { default: '<aet-step> steps.' },
    example: '<aet-stepper label="Order progress">\n  <aet-step label="Received" state="complete" description="09:12"></aet-step>\n  <aet-step label="In service" state="current"></aet-step>\n  <aet-step label="Ready" state="upcoming"></aet-step>\n</aet-stepper>',
    do: ['Mark exactly one step current and keep labels to short stage names.', 'Use `clickable` only for steps users may really revisit.'],
    dont: ["Don't use a stepper as tab navigation between unrelated sections.", "Don't invent states — only complete/current/upcoming/error exist."],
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
    childAttributes: ['disabled'],
    events: { 'aet-tab-change': 'detail { index, label }.' },
    slots: { default: '<aet-tab> panels.' },
    example: '<aet-tabs label="Order details">\n  <aet-tab label="Overview">Summary…</aet-tab>\n  <aet-tab label="Parts">Parts list…</aet-tab>\n  <aet-tab label="History" disabled>History…</aet-tab>\n</aet-tabs>',
    do: ['Keep tab labels short nouns; disable, don\'t hide, unavailable tabs when users should know they exist.'],
    dont: ["Don't nest tab sets or use tabs as page navigation (use aet-nav)."],
  },
  'aet-tag': {
    name: 'Tag', category: 'feedback',
    description: 'Classification label (category/applied filter). `removable` shows a remove button (aria-label includes the text) emitting a cancelable `aet-remove` — preventDefault() keeps the tag, otherwise it removes itself. `value` defaults to the text content.',
    defaults: { variant: 'neutral' },
    attrTypes: { value: 'string' },
    events: { 'aet-remove': 'detail { value }; cancelable — preventDefault() keeps the tag.' },
    slots: { default: 'Tag text.' },
    example: '<aet-tag variant="accent" value="brakes" removable>Brakes</aet-tag>\n<aet-tag variant="neutral">SUV</aet-tag>',
    do: ['Use tags for categories/filters the user applied and may remove.', 'Keep the text meaningful without the color.'],
    dont: ["Don't use a tag for selectable options — that is aet-chip; status is aet-badge.", "Don't make tags removable when removal has no effect on the results."],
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
  'aet-time-picker': {
    name: 'Time Picker', category: 'forms',
    description: 'Form-associated time field over the native <input type="time"> — system keyboard, validation and UI with AETHER tokens. `value`/`min`/`max` are "HH:MM" (24h, like the native control); `step` is in seconds. Native input/change reach the host; showPicker() opens the native picker.',
    attrTypes: { value: 'string', min: 'string', max: 'string' },
    extraProperties: ['name', 'required', 'disabled', 'form'],
    events: { input: 'Native, composed; host.value already synced.', change: 'Native, composed; host.value already synced.' },
    example: '<aet-time-picker label="Pickup time" name="pickup" value="09:30" min="08:00" max="18:00" step="900" required></aet-time-picker>',
    do: ['Constrain with min/max/step to the real booking window (step 900 = 15 min).', 'Pair with aet-date-picker when both date and time are needed.'],
    dont: ["Don't pass 12h strings with AM/PM as value; it is always HH:MM 24h.", "Don't build a custom clock face when the native picker fits."],
  },
  'aet-timeline': {
    name: 'Timeline', category: 'data',
    description: 'Semantic timeline (role="list"/"listitem") of <aet-timeline-item title="…" time="…" datetime="…" variant="success|warning|danger|info|neutral"> events; renders <time datetime> when given. The colored dot is reinforcement — title/time carry the meaning; the item "icon" slot replaces the dot.',
    childElement: {
      tag: 'aet-timeline-item',
      description: 'One event inside aet-timeline; variant is success|warning|danger|info|neutral. Default slot is the event description, icon slot replaces the dot.',
      attributes: ['title', 'time', 'datetime', 'variant'],
    },
    childAttributes: ['title', 'time', 'datetime', 'variant'],
    slots: {
      default: '<aet-timeline-item> events.',
      icon: 'Item slot: replaces the status dot.',
    },
    example: '<aet-timeline label="Order history">\n  <aet-timeline-item title="Order created" time="09:12" datetime="2026-12-23T09:12" variant="info">Customer approved the estimate.</aet-timeline-item>\n  <aet-timeline-item title="Service done" time="15:40" datetime="2026-12-23T15:40" variant="success">Ready for pickup.</aet-timeline-item>\n</aet-timeline>',
    do: ['Order events chronologically and always pass datetime with the visible time.', 'Keep titles as completed facts ("Service done"), detail in the slot.'],
    dont: ["Don't use a timeline for future planned steps — that is aet-stepper.", "Don't encode the event type only in the dot color; the title must say it."],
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
  'aet-toggle-group': {
    name: 'Toggle Group', category: 'forms',
    description: 'Group of toggle buttons (aria-pressed) from light-DOM <button value="…"> children, roving tabindex with ArrowLeft/ArrowRight/Home/End. Without `multiple` it is single-select (clicking the active button clears it); with `multiple`, value is the comma-joined selection. Form-associated; emits `aet-change` plus native input/change.',
    defaults: { size: 'md' },
    extraEnums: { size: ['sm', 'md'] },
    attrTypes: { value: 'string' },
    extraProperties: ['name', 'disabled', 'form'],
    events: {
      'aet-change': 'detail { value, values } — comma-joined string and array of selected values.',
      input: 'Native, composed; host.value already synced.',
      change: 'Native, composed; host.value already synced.',
    },
    slots: { default: '<button value="…"> toggles (aria-label when icon-only).' },
    example: '<aet-toggle-group label="Formatting" name="format" multiple value="bold,italic">\n  <button value="bold" aria-label="Bold">B</button>\n  <button value="italic" aria-label="Italic">I</button>\n  <button value="underline" aria-label="Underline">U</button>\n</aet-toggle-group>',
    do: ['Use multiple for independent toggles (formatting, filters) and single-select for one-of-many tools.', 'Give icon-only buttons an aria-label.'],
    dont: ["Don't use it when exactly one option must always be chosen — use aet-segmented-control.", "Don't mix actions (Save) into a toggle group; toggles hold state."],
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
  'aet-tree': {
    name: 'Tree', category: 'data',
    description: 'APG tree (role="tree"/"treeitem"/"group"): nested <aet-tree-item label="…"> children, aria-expanded/level/setsize/posinset computed. ArrowUp/ArrowDown move over visible items, ArrowRight expands/descends, ArrowLeft collapses/ascends, Home/End, typeahead, Enter/Space selects.',
    childElement: {
      tag: 'aet-tree-item',
      description: 'One node inside aet-tree; nest aet-tree-item children for branches. Icon/trailing slots belong to the item.',
      attributes: ['label', 'value', 'expanded', 'selected', 'disabled'],
    },
    childAttributes: ['value', 'expanded', 'selected', 'disabled'],
    childProperties: ['expanded', 'hasChildren', 'selected', 'value'],
    events: {
      'aet-select': 'detail { label, value } when an item is selected.',
      'aet-toggle': 'detail { label, expanded } when a branch expands/collapses.',
    },
    slots: {
      default: '<aet-tree-item> nodes.',
      icon: 'Item slot: leading icon.',
      trailing: 'Item slot: trailing content.',
    },
    example: '<aet-tree label="Categories">\n  <aet-tree-item label="Engine" expanded>\n    <aet-tree-item label="Belts" selected></aet-tree-item>\n    <aet-tree-item label="Spark plugs"></aet-tree-item>\n  </aet-tree-item>\n  <aet-tree-item label="Brakes"></aet-tree-item>\n</aet-tree>',
    do: ['Use a tree only for real hierarchies users expand/collapse (categories, folders).', 'Expand the branch containing the selected item on load.'],
    dont: ["Don't use a tree for a flat list — use aet-list.", "Don't bury the primary navigation several levels deep in a tree."],
  },
  'aet-chart': {
    name: 'Chart', category: 'data',
    description: 'Accessible SVG chart without external libraries: type="bar|line|donut", data property ([{label,value}] or {labels,series}), role="img" summary, focusable points with tooltips, legend toggles and a real data-table alternative (show-table). Series colors come from --aet-chart-series-* tokens with semantic fallbacks.',
    events: { 'aet-point-activate': 'detail with the activated point when a bar/point/slice is chosen.' },
    example: '<aet-chart type="bar" label="Orders per month"></aet-chart>',
    do: ['Always set label summarizing what the chart proves; keep the data table reachable.'],
    dont: ["Don't encode meaning in color alone — legend, labels and table carry it."],
  },
  'aet-code-block': {
    name: 'CodeBlock', category: 'data',
    description: 'Code snippet with light built-in highlighting (js/ts/html/css/bash/json), optional line numbers, wrap and copy button with aria-live feedback. Source from the code attribute or text content.',
    events: { 'aet-copy': 'detail { code, ok } after copying.' },
    example: '<aet-code-block language="js" label="Install">npm install aether-ds</aet-code-block>',
    do: ['Set language and a label describing the snippet.'],
    dont: ["Don't paste secrets or long files — link to the source instead."],
  },
  'aet-color-picker': {
    name: 'ColorPicker', category: 'forms',
    description: 'Form-associated color picker: tokenized swatch radiogroup plus validated hex/HSL entry, showing WCAG contrast of the value on light and dark. Value is canonical #rrggbb; custom palette via palette="Name:#hex,…".',
    events: { 'aet-change': 'detail { value, hsl, contrast } when the color changes.' },
    example: '<aet-color-picker label="Brand color" name="brand" value="#2563eb"></aet-color-picker>',
    do: ['Show the contrast readout when users pick colors for text or surfaces.'],
    dont: ["Don't rely on the swatch color alone — the hex value is the accessible name."],
  },
  'aet-context-menu': {
    name: 'ContextMenu', category: 'navigation',
    description: 'Context menu over a slotted target: opens on right-click at the pointer and via Menu/Shift+F10 from the keyboard, reusing aet-menu items and language tokens. Esc closes and returns focus.',
    events: { 'aet-select': 'detail { value, label, index } when an item is chosen.', 'aet-open': 'detail { x, y } on open.', 'aet-close': 'Fired on close.' },
    slots: { target: 'The element the menu acts on.', default: 'Menu items (button/a/hr), same contract as aet-menu.' },
    example: '<aet-context-menu label="Order actions"><div slot="target">Order #1042</div><button value="open">Open</button><button value="print">Print</button></aet-context-menu>',
    do: ['Mirror every context action in a visible control for discoverability.'],
    dont: ["Don't hide the only path to a critical action behind right-click."],
  },
  'aet-data-grid': {
    name: 'DataGrid', category: 'data',
    description: 'Full data grid: sortable columns (aria-sort), text filter, single/multiple selection with shift-range, integrated pagination, complete APG grid keyboard navigation. Data/columns via properties or declarative <aet-column> children. Pagination (not virtualization) keeps DOM bounded and aria-rowcount honest.',
    events: { 'aet-sort': 'Sort changed.', 'aet-filter': 'Filter changed.', 'aet-selection-change': 'Selection changed.', 'aet-page-change': 'Page changed.', 'aet-row-activate': 'Row activated via Enter/double-click.' },
    example: '<aet-data-grid label="Work orders" selection="multiple" filterable page-size="10"></aet-data-grid>',
    do: ['Set label and key-field to a stable id; format values via column format functions.'],
    dont: ["Don't load tens of thousands of rows client-side — paginate on the server."],
  },
  'aet-form-field': {
    name: 'FormField', category: 'forms',
    description: 'Standard label + hint + error wrapper around a slotted control: wires aria-description/aria-invalid/required/disabled and generated for/id for native controls.',
    slots: { default: 'The control (without its own label/hint/error).', label: 'Custom label content.', hint: 'Custom hint content.', error: 'Custom error content.' },
    example: '<aet-form-field label="Plate" hint="ABC-1D23 format" required><aet-input name="plate"></aet-input></aet-form-field>',
    do: ['Use one form-field per control so errors are announced consistently.'],
    dont: ["Don't duplicate label/hint/error on the inner control."],
  },
  'aet-image': {
    name: 'Image', category: 'data',
    description: 'Image with native lazy loading, tokenized skeleton, aspect-ratio, object-fit and error fallback (fallback-src, then fallback slot/placeholder). alt is required; caption becomes figure/figcaption.',
    events: { 'aet-load': 'detail { src } on load.', 'aet-error': 'detail { src } on error.' },
    slots: { fallback: 'Custom error placeholder.', caption: 'Figure caption.' },
    example: '<aet-image src="/shop.jpg" alt="Workshop facade" ratio="16/9"></aet-image>',
    do: ['Write alt text that conveys the information, or alt="" for decoration.'],
    dont: ["Don't omit alt — the component warns in console."],
  },
  'aet-kanban': {
    name: 'Kanban', category: 'data',
    description: 'Kanban board of <aet-kanban-column> and <aet-kanban-card> children with HTML5 drag-and-drop plus a complete keyboard alternative (Space picks up, arrows move, Space drops, Esc cancels, aria-live announcements) and optional WIP limits per column.',
    childElement: { tag: 'aet-kanban-column', description: 'One column; contains aet-kanban-card children.', attributes: ['label', 'value', 'wip', 'description'] },
    childAttributes: ['label', 'value', 'wip', 'description'],
    events: { 'aet-move': 'detail { card, value, from, to } after a card moves.' },
    slots: { default: '<aet-kanban-column> columns with <aet-kanban-card> cards.' },
    example: '<aet-kanban label="Work orders"><aet-kanban-column label="Waiting" value="waiting" wip="5"><aet-kanban-card label="Order 1042" value="1042">Brake service</aet-kanban-card></aet-kanban-column><aet-kanban-column label="Done" value="done"></aet-kanban-column></aet-kanban>',
    do: ['Give every card a label; set wip where flow limits matter.'],
    dont: ["Don't rely on drag alone — keyboard move is a first-class path, keep it enabled."],
  },
  'aet-link': {
    name: 'Link', category: 'actions',
    description: 'Tokenized link with variants (default/subtle/standalone), automatic rel="noopener noreferrer" for target="_blank", unsafe schemes refused, aria-current via current, optional external icon and sr-only new-tab notice.',
    slots: { default: 'Link text.' },
    example: '<aet-link href="https://example.com" external>Documentation</aet-link>',
    do: ['Use descriptive link text that makes sense out of context.'],
    dont: ["Don't use a link for actions — use aet-button."],
  },
  'aet-qr-code': {
    name: 'QrCode', category: 'data',
    description: 'QR code rendered as accessible SVG by a built-in encoder (byte UTF-8, versions 1-10, error correction L/M/Q/H, ISO mask penalty evaluation) — no external library. Overflow shows role="alert" instead of a broken code.',
    example: '<aet-qr-code value="https://aether-ten-hazel.vercel.app/" label="AETHER site"></aet-qr-code>',
    do: ['Set label describing the destination; keep the quiet zone intact.'],
    dont: ["Don't shrink below scannable size or recolor modules low-contrast."],
  },
  'aet-rich-text': {
    name: 'RichText', category: 'forms',
    description: 'Form-associated rich text editor: contenteditable with accessible toolbar (bold/italic/underline/lists/link/undo/redo) and sanitized HTML output — allowlist tags, only safe hrefs, paste sanitized, no external dependency.',
    example: '<aet-rich-text label="Service notes" name="notes"></aet-rich-text>',
    do: ['Treat value as sanitized HTML; still validate on the server.'],
    dont: ["Don't expect arbitrary HTML to survive — the allowlist is intentional."],
  },
  'aet-scroll-area': {
    name: 'ScrollArea', category: 'layout',
    description: 'Scroll region with language-tokenized native scrollbar and optional edge fade veils; native wheel/touch/keyboard scrolling and accessibility preserved. label makes it a named region.',
    events: { 'aet-scroll': 'detail with scroll metrics, throttled per frame.' },
    slots: { default: 'Scrollable content.' },
    example: '<aet-scroll-area label="Order history" fade style="height:16rem"><p>…</p></aet-scroll-area>',
    do: ['Give the area an explicit height and a label when it is a landmark-like region.'],
    dont: ["Don't nest scroll areas or trap page scroll on mobile."],
  },
  'aet-signature-pad': {
    name: 'SignaturePad', category: 'forms',
    description: 'Form-associated signature pad: pointer drawing (mouse/touch/pen, pressure-aware) exported as PNG data URL, clear/undo stroke stack, typed-signature alternative, required validation, redraws on resize/theme change.',
    events: { 'aet-change': 'detail { value, empty, mode } after signing/clearing/undo/typing.' },
    example: '<aet-signature-pad label="Customer signature" name="signature" required typed></aet-signature-pad>',
    do: ['Enable typed as the accessible alternative to drawing.'],
    dont: ["Don't treat the PNG as legal proof by itself — pair with your signing flow."],
  },
  'aet-split-pane': {
    name: 'SplitPane', category: 'layout',
    description: 'Resizable split panes: draggable separator with complete keyboard control (arrows/Home/End/PgUp/PgDn/Enter), role="separator" with aria values, min/max, collapse and optional localStorage persistence.',
    events: { 'aet-resize': 'detail { value, collapsed } while resizing.', 'aet-change': 'Committed size.', 'aet-collapse': 'Panel collapsed.', 'aet-expand': 'Panel expanded.' },
    slots: { start: 'First panel.', end: 'Second panel.' },
    example: '<aet-split-pane label="Orders and detail" value="40"><div slot="start">List</div><div slot="end">Detail</div></aet-split-pane>',
    do: ['Set min/max so neither panel becomes unusable.'],
    dont: ["Don't hide essential content in a collapsible panel without another path."],
  },
  'aet-text': {
    name: 'Text', category: 'data',
    description: 'Tokenized typography primitives: aet-text (variant body/lead/caption/label/overline) and aet-heading (semantic level 1-6, visual size independent of hierarchy).',
    childElement: { tag: 'aet-heading', description: 'Semantic heading with tokenized scale.', attributes: ['level', 'size', 'weight', 'tone', 'align', 'truncate', 'lines'] },
    childAttributes: ['level', 'size', 'weight', 'tone', 'align', 'truncate', 'lines'],
    slots: { default: 'Text content.' },
    example: '<aet-heading level="2">Work orders</aet-heading><aet-text variant="lead">Today at the shop.</aet-text>',
    do: ['Keep heading levels semantic; adjust size for visuals.'],
    dont: ["Don't skip heading levels for looks."],
  },
  'aet-otp-input': {
    name: 'OtpInput', category: 'forms',
    description: 'One-time-code input: per-digit boxes with auto-advance, paste distribution, one-time-code autofill, arrows/Home/End, form-associated, aet-complete on completion.',
    events: { 'aet-input': 'detail { value, complete }.', 'aet-change': 'detail { value, complete }.', 'aet-complete': 'detail { value } when the code becomes complete.' },
    example: '<aet-otp-input label="Verification code" name="code" length="6" required></aet-otp-input>',
    do: ['Use length matching the code you send; keep autocomplete one-time-code.'],
    dont: ["Don't block paste — distribution is built in."],
  },
  'aet-password-field': {
    name: 'PasswordField', category: 'forms',
    description: 'Password field with show/hide toggle (aria-pressed) and accessible strength meter (entropy-based score 0-4, role=meter), form-associated.',
    events: { 'aet-input': 'detail { value, score }.', 'aet-toggle': 'detail { visible }.' },
    example: '<aet-password-field label="Password" name="password" autocomplete="new-password" required></aet-password-field>',
    do: ['Use autocomplete new-password on sign-up, current-password on sign-in.'],
    dont: ["Don't hide the strength meter on sign-up (no-strength is for sign-in)."],
  },
  'aet-transfer-list': {
    name: 'TransferList', category: 'forms',
    description: 'Dual-list transfer: two multiselectable listboxes, move checked/all both ways, optional per-panel search, counters, keyboard + typeahead, form-associated (value = right side).',
    events: { 'aet-change': 'detail { value } — selected values in items order.' },
    example: '<aet-transfer-list label="Permissions" name="perms" items=\'[{"value":"read","label":"Read"},{"value":"write","label":"Write"}]\'></aet-transfer-list>',
    do: ['Label both panels (source-label/target-label).'],
    dont: ["Don't use for huge sets without searchable."],
  },
  'aet-cascader': {
    name: 'Cascader', category: 'forms',
    description: 'Hierarchical cascader: trigger with breadcrumb path, column-per-level panel, full keyboard (arrows/Enter/Esc/typeahead), form-associated path value.',
    events: { 'aet-change': 'detail { value, path, labels }.' },
    example: '<aet-cascader label="Category" name="category" options=\'[{"value":"engine","label":"Engine","children":[{"value":"oil","label":"Oil"}]}]\'></aet-cascader>',
    do: ['Keep depth shallow (2-4 levels).'],
    dont: ["Don't use when a flat select suffices."],
  },
  'aet-mentions': {
    name: 'Mentions', category: 'forms',
    description: 'Textarea with @mentions: accessible listbox (aria-activedescendant), prefix-first filtering, Enter inserts @label, form-associated.',
    events: { 'aet-mention': 'detail { user, value }.', 'aet-input': 'detail { value }.' },
    example: '<aet-mentions label="Comment" name="comment" users=\'[{"id":"ana","label":"Ana Souza"}]\'></aet-mentions>',
    do: ['Pass users as [{id,label}]; store ids server-side by resolving labels.'],
    dont: ["Don't rely on label uniqueness for identity — keep the id mapping."],
  },
  'aet-tour': {
    name: 'Tour', category: 'feedback',
    description: 'Onboarding tour: spotlight overlay, positioned card (dialog), focus trap, Esc/arrows, progress, centered fallback when target is missing.',
    events: { 'aet-tour-change': 'detail { index, step, total }.', 'aet-tour-end': 'detail { index, total, completed, reason }.' },
    example: '<aet-tour id="tour" steps=\'[{"target":"#orders","title":"Orders","body":"Start here."}]\'></aet-tour>',
    do: ['Keep tours short (3-5 steps); always allow skip.'],
    dont: ["Don't tour on every visit — remember completion."],
  },
  'aet-map': {
    name: 'Map', category: 'data',
    description: 'Tokenized OpenStreetMap embed (no API key): lazy iframe with marker, accessible title, external link, invalid-coordinates fallback. It is an embed, not a map engine.',
    example: '<aet-map lat="-23.5505" lng="-46.6333" zoom="15" label="Workshop location" marker-label="Central Auto Shop"></aet-map>',
    do: ['Set label and marker-label describing the place.'],
    dont: ["Don't expect programmatic pan/zoom or custom layers — that needs a map engine."],
  },
  'aet-video-player': {
    name: 'VideoPlayer', category: 'data',
    description: 'Accessible video player over native <video>: custom glass controls (play, seek with aria-valuetext, volume, speed, captions track, fullscreen), keyboard shortcuts, no library.',
    events: { 'aet-play': 'Playback started.', 'aet-pause': 'Paused.', 'aet-ended': 'Finished.', 'aet-timeupdate': 'Throttled progress detail.' },
    example: '<aet-video-player src="/demo.mp4" poster="/demo.jpg" label="Product demo"></aet-video-player>',
    do: ['Provide captions-src for spoken content.'],
    dont: ["Don't autoplay with sound."],
  },
  'aet-audio-player': {
    name: 'AudioPlayer', category: 'data',
    description: 'Accessible audio player over native <audio>: artwork, title/artist, play, seek, volume, speed, keyboard shortcuts, no library.',
    events: { 'aet-play': 'Playback started.', 'aet-pause': 'Paused.', 'aet-ended': 'Finished.', 'aet-timeupdate': 'Throttled progress detail.' },
    example: '<aet-audio-player src="/episode.mp3" label="Episode 12" artist="AETHER cast"></aet-audio-player>',
    do: ['Set label to the track title.'],
    dont: ["Don't autoplay."],
  },
  'aet-pdf-viewer': {
    name: 'PdfViewer', category: 'data',
    description: 'PDF viewer using the browser native renderer (<object>) with tokenized toolbar, open/download actions and accessible fallback. No page/zoom API — rendering belongs to the browser.',
    example: '<aet-pdf-viewer src="/manual.pdf" label="Service manual"></aet-pdf-viewer>',
    do: ['Always keep the download path visible.'],
    dont: ["Don't expect page control or text search API."],
  },
  'aet-gantt': {
    name: 'Gantt', category: 'data',
    description: 'Gantt chart: auto time scale (day/week/month ticks), progress bars, dependency elbows, today marker, focusable bars with full aria-labels, accessible data-table alternative.',
    events: { 'aet-select': 'detail { task } on bar activation.' },
    example: '<aet-gantt label="Restoration plan" tasks=\'[{"id":"a","label":"Teardown","start":"2026-01-05","end":"2026-01-09","progress":60}]\'></aet-gantt>',
    do: ['Keep the table alternative enabled for screen-reader users.'],
    dont: ["Don't encode status by bar color alone — progress % is text."],
  },
  'aet-org-chart': {
    name: 'OrgChart', category: 'data',
    description: 'Org chart: nested-list semantics with CSS connectors, focusable nodes, collapse/expand by button and keyboard, no duplicated accessible copy.',
    events: { 'aet-select': 'detail { node }.', 'aet-toggle': 'detail { node, expanded }.' },
    example: '<aet-org-chart label="Team" data=\'{"id":"ceo","label":"Ana","role":"CEO","children":[{"id":"cto","label":"Leo","role":"CTO"}]}\'></aet-org-chart>',
    do: ['Include role under each name.'],
    dont: ["Don't nest deeper than the org really is."],
  },
  'aet-image-cropper': {
    name: 'ImageCropper', category: 'forms',
    description: 'Image cropper: canvas + focusable crop region with 8 handles, pointer and full keyboard control (arrows move, Shift+arrows resize), aspect lock, PNG data-URL value, form-associated.',
    events: { 'aet-crop': 'detail { dataUrl, rect, pixelRect }.', 'aet-error': 'detail { message } on CORS/export failure.' },
    example: '<aet-image-cropper label="Profile photo" name="photo" src="/photo.jpg" aspect="1"></aet-image-cropper>',
    do: ['Set aspect when the destination is fixed-ratio.'],
    dont: ["Don't crop cross-origin images without CORS — export will fail loudly."],
  },
  'aet-diff-viewer': {
    name: 'DiffViewer', category: 'data',
    description: 'Line diff viewer (built-in LCS, no library): unified/split modes, line numbers, +/− stats, context folding, sr-only added/removed prefixes, fully escaped content.',
    example: '<aet-diff-viewer label="Config changes" old-label="Before" new-label="After"></aet-diff-viewer>',
    do: ['Set oldText/newText properties for large texts instead of attributes.'],
    dont: ["Don't render untrusted diffs without the built-in escaping — it is always on."],
  },
  'aet-markdown-editor': {
    name: 'MarkdownEditor', category: 'forms',
    description: 'Markdown editor with split/tabs/edit/preview modes, accessible toolbar, built-in lightweight parser (documented subset) whose output always passes the rich-text sanitizer. Value is raw Markdown, form-associated.',
    events: { 'aet-input': 'detail { value }.', 'aet-change': 'detail { value }.' },
    example: '<aet-markdown-editor label="Release notes" name="notes" mode="split"></aet-markdown-editor>',
    do: ['Stay within the documented subset (headings, emphasis, lists, links, code, quote).'],
    dont: ["Don't expect tables/footnotes/raw HTML — raw HTML is escaped by design."],
  },

};

const LANGUAGES = [
  {
    id: 'glass', name: 'Glass',
    philosophy: 'Liquid Glass material: translucent layers refracting colored depth, specular rim and hover sheen, floating capsule navigation. Wins by impact.',
    whenToUse: 'Premium SaaS, dashboards that should impress, product showcases.',
    refusals: ['One contained material only: the only gradient is light on the glass itself (sheen/rim); no glow or decorative colored shadow.', 'Never glass-on-glass until contrast dies; AA contrast is a Core requirement.'],
    modes: ['liquid', 'aero'],
  },
  {
    id: 'fun', name: 'Fun',
    philosophy: 'Personality and expression: square printed blocks, thick strokes, hard offset shadows that collapse on press. Wins by emotion. Four modes: cartoon, editorial, geometric, pop.',
    whenToUse: 'Consumer products, brands with voice, anything that should feel alive.',
    refusals: ['Expressive, never childish.', 'Direct tone in critical flows (payments, errors, destructive actions).'],
    modes: ['cartoon', 'editorial', 'geometric', 'pop'],
  },
  {
    id: 'mdl', name: 'MDL',
    philosophy: 'Familiarity and productivity: tonal layers, state layers, borderless tonal navigation, standard motion without bounce. Inspired by current Material — never copied. Wins by habit.',
    whenToUse: 'Internal tools, dense productivity apps, users coming from Material ecosystems.',
    refusals: ['Inspired by Material, never copy its components/tokens.'],
  },
  {
    id: 'minimal', name: 'Minimal',
    philosophy: 'Essentiality, precision, monochrome timelessness: hairlines and space, zero shadow, navigation without a box. Wins by maturity.',
    whenToUse: 'Serious/professional tools, editorial content, long-lived products.',
    refusals: ['Monochrome: no decorative color.', 'No emptiness that removes information.'],
  },
];

const FUN_MODES = [
  { id: 'cartoon', description: 'Playful comic blocks: thickest stroke, rounded display type, most elastic press. Only affects the Fun language.' },
  { id: 'editorial', description: 'Magazine system: serif type, flat surfaces, hairline rules, index-style navigation. Only affects the Fun language.' },
  { id: 'geometric', description: 'Sharp geometry: zero-radius blocks, wide-tracked uppercase, precise motion. Only affects the Fun language.' },
  { id: 'pop', description: 'Loud pop stickers: saturated flat color, colored hard shadows, bounciest press. Only affects the Fun language.' },
];

const GLASS_MODES = [
  { id: 'liquid', description: 'Contained Liquid Glass (the Glass default): blur 28, saturate ~2, translucent surfaces with specular sheen. Only affects the Glass language.' },
  { id: 'aero', description: 'Maximum glassmorphism, Aero/Windows 7 spirit: strong transparency, blur 40, saturate 2.6, intense specular reflection, light rims, exaggerated depth over colorful wallpaper. Only affects the Glass language.' },
];

const USAGE_RULES = [
  'Use only components that exist in this manifest (the aet-* tags listed here, plus the child elements aet-tab, aet-accordion-item, aet-list-item, aet-step, aet-tree-item and aet-timeline-item). Never invent a component, attribute, variant or event — if it is not listed here, it does not exist.',
  'Install once: import the token CSS, the components CSS, then the JS that registers the elements (see install). Components are framework-agnostic Web Components; use them as plain HTML tags in any framework.',
  'Pick exactly one design language per product surface via data-aether-language="glass|fun|mdl|minimal" on <html> (or a subtree). Language is identity, not theme: data-aether-theme="dark|light" and data-aether-density="comfortable|compact" are orthogonal axes. data-aether-mode="cartoon|editorial|geometric|pop" only affects Fun.',
  'Same component, same API in every language. To change identity, change the language attribute — never fork a component per language and never restyle a component to imitate another language.',
  'Style your own layout with semantic tokens only: var(--aet-color-surface), var(--aet-color-text-muted), var(--aet-space-4), var(--aet-radius-lg)… Token names describe roles, not values.',
  'Never hard-code a hex/rgb color, radius, shadow or spacing where a semantic token exists. Never use global palette tokens (blue-500 style) in product CSS.',
  'Spacing is a closed 4px-based scale (--aet-space-1/2/3/4/6/8/12/16). There is no 13px step; if a layout needs one, the layout is wrong.',
  'Accessibility is part of the contract: WCAG 2.2 AA contrast, visible focus, state never communicated by color alone (color + icon + text), every form field gets a visible label, essential content never hidden in a tooltip.',
  'A language is a whole system, not a color mask: geometry, border, elevation/material, typography (weight/tracking/case), motion signature, rhythm and navigation treatment all come from tokens (--aet-radius-*, --aet-shadow-*, --aet-type-*, --aet-motion-*/--aet-duration-*, --aet-layout-*, --aet-nav-*). Build custom surfaces from those roles so they inherit the system; never add a generic side border to navigation — Glass/Fun/MDL mark the current item by background, Minimal/Editorial by a 2px rule.',
  'Respect prefers-reduced-motion; feedback motion is 120–200ms on the language curve (--aet-duration-fast/normal, --aet-ease-out/spring). duration-slow (<=320ms) is only for large surfaces/dialogs.',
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
  ['--aet-color-surface-sunken', 'Sunken well surface (tracks, fields).'],
  ['--aet-color-state-hover', 'Hover state layer (translucent veil over the surface).'],
  ['--aet-color-state-pressed', 'Pressed state layer.'],
  ['--aet-color-nav-bg', 'Navigation container background (glass capsule / block / tonal / transparent).'],
  ['--aet-color-nav-current-bg', 'Current navigation item background.'],
  ['--aet-color-nav-current-text', 'Current navigation item text.'],
  ['--aet-shadow-sm', 'Small elevation (language material: rim, hard offset, tonal, or none).'],
  ['--aet-shadow-md', 'Medium elevation shadow.'],
  ['--aet-shadow-card', 'Card elevation shadow.'],
  ['--aet-shadow-hover', 'Hover elevation of interactive surfaces.'],
  ['--aet-shadow-pressed', 'Pressed shadow (collapses in Fun, sinks in Glass).'],
  ['--aet-shadow-nav', 'Navigation container shadow.'],
  ['--aet-shadow-nav-current', 'Current navigation item shadow.'],
  ['--aet-border-width', 'Default border thickness (language-dependent).'],
  ['--aet-border-width-strong', 'Emphasis border thickness.'],
  ['--aet-font-display', 'Display font stack of the language.'],
  ['--aet-font-body', 'Body font stack of the language.'],
  ['--aet-type-display-weight', 'Display type weight.'],
  ['--aet-type-display-tracking', 'Display type tracking.'],
  ['--aet-type-label-tracking', 'Eyebrow label tracking.'],
  ['--aet-type-button-transform', 'Button label case (uppercase/none).'],
  ['--aet-duration-fast', 'Fast feedback motion (120–200ms, language-dependent).'],
  ['--aet-duration-normal', 'Normal transition motion (language-dependent).'],
  ['--aet-duration-slow', 'Large-surface motion only (<=320ms).'],
  ['--aet-ease-out', 'Standard easing of the language.'],
  ['--aet-ease-spring', 'Signature easing of the language (elastic in Fun, none in MDL/Minimal).'],
  ['--aet-motion-press-x', 'Press translation X (block sinks into its shadow).'],
  ['--aet-motion-press-scale', 'Press scale (glass compresses).'],
  ['--aet-motion-hover-y', 'Hover lift (0 in Minimal).'],
  ['--aet-layout-card-pad-x', 'Card horizontal padding (language rhythm).'],
  ['--aet-layout-nav-gap', 'Navigation item gap.'],
  ['--aet-layout-nav-item-height', 'Navigation item min-height.'],
  ['--aet-nav-radius', 'Navigation container radius.'],
  ['--aet-nav-item-radius', 'Navigation item radius (capsule/block/tonal/square).'],
  ['--aet-nav-indicator-width', 'Current-item side indicator width (0 except Minimal/Editorial: 2px rule).'],
  ['--aet-effect-blur', 'Backdrop blur (Glass only; 0 elsewhere).'],
  ['--aet-effect-surface-opacity', 'Surface opacity (translucent in Glass, 1 elsewhere).'],
  ['--aet-effect-accent-opacity', 'Accent opacity for primary actions (translucent glass in Glass — Aero more than Liquid — 1 elsewhere).'],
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
  // Componentes com elemento filho no mesmo arquivo (aet-tabs/aet-tab,
  // aet-accordion/aet-accordion-item, …): observedAttributes mistura host e
  // filho; childAttributes são os que pertencem só ao filho.
  const ownAttrs = attrNames.filter(
    (a) => !(curated.childAttributes ?? []).includes(a));

  const enums = { ...found.enums, ...(curated.extraEnums ?? {}) };
  const attributes = ownAttrs.map((name) => {
    const attr = { name };
    if (enums[name]?.length) {
      attr.type = 'enum';
      attr.values = enums[name];
    } else if (curated.attrTypes?.[name]) attr.type = curated.attrTypes[name];
    else if (BOOLEAN_ATTRS.has(name) || found.booleans.has(name)) attr.type = 'boolean';
    else if (NUMBER_ATTRS.has(name)) attr.type = 'number';
    else attr.type = 'string';
    if (curated.defaults?.[name] !== undefined) attr.default = curated.defaults[name];
    attr.description = describeAttribute(name);
    return attr;
  });

  const variants = {};
  for (const attr of attributes) {
    if (attr.type === 'enum') variants[attr.name] = attr.values;
  }

  const eventNames = new Set([...found.events, ...Object.keys(curated.events ?? {})]);
  // Eventos internos que o extrator captura mas o host não emite
  // (ex.: fallback dispatchEvent no <dialog> interno da command palette).
  for (const excluded of curated.excludeEvents ?? []) eventNames.delete(excluded);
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
  ])].filter((p) => !(curated.childProperties ?? []).includes(p)).sort();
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
for (const mode of [...FUN_MODES, ...GLASS_MODES]) {
  if (!modeIds.includes(mode.id)) throw new Error(`Modo ${mode.id} fora dos tokens`);
}

const manifest = {
  name: 'AETHER',
  package: pkg.name,
  version: pkg.version,
  description: `One Core, four design languages (Glass, Fun, MDL, Minimal). ${components.length} framework-agnostic aet-* Web Components + DTCG design tokens, WCAG 2.2 AA, zero runtime dependencies. Build by hand or with AI and get beautiful, consistent, standardized, easy results.`,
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
    mode: { attribute: 'data-aether-mode', values: modeIds, appliesTo: 'fun (cartoon|editorial|geometric|pop) and glass (liquid|aero) only' },
    theme: { attribute: 'data-aether-theme', values: ['dark', 'light'], default: 'dark' },
    density: { attribute: 'data-aether-density', values: ['comfortable', 'compact'], default: 'comfortable' },
  },
  languages: LANGUAGES,
  funModes: FUN_MODES,
  glassModes: GLASS_MODES,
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
> Material-inspired, never copied) and Minimal (monochrome). ${components.length}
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
- [Component manifest](${RAW}/src/manifest.json): machine-readable manifest of the ${components.length} components (attributes, variants, events, slots, examples), languages/modes and usage rules.
- [MCP server](${RAW}/mcp/README.md): live tools for agents — list_components, get_component, list_languages, get_tokens, get_usage_rules (stdio, \`npx aether-ds-mcp\` once published; from a clone: \`node mcp/server.mjs\`).
- [Agent skill](${RAW}/skills/aether-ds/SKILL.md): installable skill teaching an agent when and how to use AETHER.
- [AGENTS.md](${RAW}/AGENTS.md): global usage rules for agents (and repo contract).

## Components

${Object.entries(byCategory).map(([cat, list]) =>
  `- ${cat}: ${list.map((c) => `\`${c.tag}\``).join(', ')}`).join('\n')}

## Languages

${LANGUAGES.map((l) => `- **${l.name}** (\`data-aether-language="${l.id}"\`): ${l.philosophy}`).join('\n')}
- Fun modes (\`data-aether-mode\`, Fun only): cartoon, editorial, geometric, pop. Glass modes (Glass only): liquid (contained default), aero (maximum glassmorphism).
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

> One Core, four design languages (Glass, Fun, MDL, Minimal), ${components.length}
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
| \`data-aether-mode\` | ${modeIds.join(' · ')} | cartoon/editorial/geometric/pop affect Fun only; liquid/aero affect Glass only |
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

### Glass modes

${GLASS_MODES.map((m) => `- \`${m.id}\`: ${m.description}`).join('\n')}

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

## Components (${components.length} + child elements)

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

console.log(`manifest: ${components.length} components, ${languageIds.length} languages, ${modeIds.length} modes (v${pkg.version})`);
console.log('wrote src/manifest.json, llms.txt, llms-full.txt');
