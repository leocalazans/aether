/*
 * Pure helpers for the public AETHER component catalog.
 *
 * The catalog deliberately reads src/manifest.json at runtime instead of
 * carrying a second component list. These helpers stay DOM-free so the
 * search, grouping and Storybook-link contracts can be unit-tested.
 */

export const CATEGORY_ORDER = [
  'actions',
  'forms',
  'feedback',
  'navigation',
  'data',
  'layout',
];

export function normalizeText(value) {
  return String(value ?? '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim();
}

export function sortComponents(components) {
  const categoryRank = new Map(CATEGORY_ORDER.map((category, index) => [category, index]));
  return [...components].sort((a, b) => {
    const byCategory = (categoryRank.get(a.category) ?? 99) - (categoryRank.get(b.category) ?? 99);
    if (byCategory !== 0) return byCategory;
    return a.name.localeCompare(b.name, 'en');
  });
}

export function filterComponents(components, { query = '', category = 'all' } = {}) {
  const needle = normalizeText(query);
  return sortComponents(components).filter((component) => {
    if (category !== 'all' && component.category !== category) return false;
    if (!needle) return true;

    const haystack = normalizeText([
      component.name,
      component.tag,
      component.category,
      component.description,
      component.example,
      ...(component.do ?? []),
      ...(component.dont ?? []),
      ...(component.attributes ?? []).map((attribute) => attribute.name),
      ...(component.events ?? []).map((event) => event.name),
    ].join(' '));

    return needle.split(/\s+/).every((term) => haystack.includes(term));
  });
}

export function groupComponents(components) {
  const sorted = sortComponents(components);
  return CATEGORY_ORDER
    .map((category) => ({
      category,
      components: sorted.filter((component) => component.category === category),
    }))
    .filter((group) => group.components.length > 0);
}

export function storybookDocsId(component) {
  const category = normalizeText(component.category).replace(/[^a-z0-9]+/g, '-');
  const name = normalizeText(component.name).replace(/[^a-z0-9]/g, '');
  return `components-${category}-${name}--docs`;
}

export function previewMarkup(example) {
  return String(example ?? '')
    .replace(/<script\b[^>]*>[\s\S]*?<\/script\s*>/gi, '')
    .trim();
}

export function escapeHtml(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}
