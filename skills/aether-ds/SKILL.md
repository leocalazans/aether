---
name: aether-ds
description: Build UI with the AETHER design system (npm aether-ds) — 83 aet-* Web Components, four design languages (Glass, Fun, MDL, Minimal), DTCG semantic tokens, WCAG 2.2 AA. Use when a project uses or should use AETHER, when generating screens/components with aet-* tags, choosing a design language, or styling with --aet-* tokens. Never invent components, attributes or variants; check the manifest/MCP first.
---

# AETHER design system

One Core, four design languages. The same `<aet-button>` changes shape,
surface, feedback and identity with the language — its API never changes.
83 framework-agnostic Web Components (`aet-*` + child elements like `aet-tab`), DTCG tokens,
zero runtime dependencies, WCAG 2.2 AA proven by tests.

## When to use

- The project already depends on `aether-ds`, or the user asks for
  AETHER / `aet-*` components / one of the four languages.
- Generating or editing UI (HTML, React, Vue, Svelte — custom elements
  work everywhere) in such a project.
- Choosing a visual identity: Glass vs Fun vs MDL vs Minimal.

Do not use it to restyle a project that has its own design system, and
do not mix AETHER components with another component library on the same
surface.

## First: get the exact API (do not guess)

In order of preference:

1. **MCP server** (if connected): `get_usage_rules` first, then
   `list_components` / `get_component` for exact attributes, variants,
   events and examples; `get_tokens` for CSS variables;
   `list_languages` for language choice. Setup: `mcp/README.md` in the
   repo (Claude Code, Cursor, OpenCode snippets).
2. **llms-full.txt** — complete docs in one file:
   https://raw.githubusercontent.com/leocalazans/aether/main/llms-full.txt
3. **src/manifest.json** — machine-readable manifest of all 83
   components, languages/modes and usage rules.

If a component, attribute, variant or event is not in the manifest, it
does not exist. Pick the closest real one instead of inventing API.

## Install

```bash
npm install aether-ds
```

```js
import 'aether-ds/css';            // tokens (--aet-* custom properties)
import 'aether-ds/components.css'; // component host/light-DOM styles
import 'aether-ds';                // registers the aet-* elements
```

CDN / no build: load `tokens/aether.css`, `src/components.css` and
`src/index.js` from `https://cdn.jsdelivr.net/npm/aether-ds@1/…`.

Pick the axes on `<html>` (or any subtree):

```html
<html data-aether-language="glass" data-aether-theme="dark" data-aether-density="comfortable">
```

## Choose the language (identity, not theme)

| Language | Philosophy | Choose for |
|---|---|---|
| `glass` | Liquid Glass material, depth, premium restraint | Premium SaaS, dashboards, showcases |
| `fun` | Square, blocky, expressive (+ modes below) | Consumer products, brands with voice |
| `mdl` | Familiar, productive, Material-inspired (never copied) | Internal tools, dense productivity apps |
| `minimal` | Monochrome, essential, precise | Serious/professional tools, editorial |

- Fun modes: `data-aether-mode="cartoon|editorial|geometric|pop"`
  (affects Fun only). Glass modes: `data-aether-mode="liquid|aero"`
  (affects Glass only; liquid = contained default, aero = maximum
  glassmorphism).
- Orthogonal axes: `data-aether-theme="dark|light"`,
  `data-aether-density="comfortable|compact"`. Language ≠ theme; never
  simulate a language by restyling components or swapping colors.
- One language per product surface. Refusals are hard rules: Glass =
  one contained effect (no gradient/glow); Fun = expressive, never
  childish, direct tone in critical flows; MDL = inspired, never
  copied; Minimal = no decorative color, no emptiness that removes
  information.

## Components (83 + child elements)

- layout: `aet-accordion`, `aet-card`, `aet-dialog`, `aet-divider`, `aet-drawer`, `aet-popover`, `aet-scroll-area`, `aet-split-pane`, `aet-stepper`
- feedback: `aet-tour`, `aet-alert`, `aet-badge`, `aet-banner`, `aet-empty-state`, `aet-progress`, `aet-skeleton`, `aet-spinner`, `aet-tag`, `aet-toast`, `aet-tooltip`
- data: `aet-map`, `aet-video-player`, `aet-audio-player`, `aet-pdf-viewer`, `aet-gantt`, `aet-org-chart`, `aet-diff-viewer`, `aet-avatar-group`, `aet-avatar`, `aet-calendar`, `aet-carousel`, `aet-chart`, `aet-code-block`, `aet-data-grid`, `aet-image`, `aet-kanban`, `aet-kbd`, `aet-list`, `aet-qr-code`, `aet-stat`, `aet-table`, `aet-text`, `aet-timeline`, `aet-tree`
- navigation: `aet-bottom-navigation`, `aet-breadcrumb`, `aet-context-menu`, `aet-dropdown-menu`, `aet-menu`, `aet-nav`, `aet-pagination`, `aet-tabs`
- actions: `aet-button`, `aet-command-palette`, `aet-icon-button`, `aet-link`
- forms: `aet-otp-input`, `aet-password-field`, `aet-transfer-list`, `aet-cascader`, `aet-mentions`, `aet-image-cropper`, `aet-markdown-editor`, `aet-checkbox`, `aet-chip`, `aet-color-picker`, `aet-combobox`, `aet-date-picker`, `aet-file-upload`, `aet-form-field`, `aet-input`, `aet-number-input`, `aet-radio`, `aet-rating`, `aet-rich-text`, `aet-segmented-control`, `aet-select`, `aet-signature-pad`, `aet-slider`, `aet-switch`, `aet-textarea`, `aet-time-picker`, `aet-toggle-group`


```html
<aet-card elevated>
  <h3 slot="header">Order #42</h3>
  <p>Brake service — due Friday.</p>
  <div slot="footer">
    <aet-badge variant="success" dot>Done</aet-badge>
    <aet-button variant="primary">Open</aet-button>
  </div>
</aet-card>
```

## Rules (global — follow all)

1. Only manifest components/attributes/variants/events. Never invent.
2. Style your own layout with **semantic tokens only**:
   `var(--aet-color-surface)`, `var(--aet-color-text-muted)`,
   `var(--aet-space-4)`, `var(--aet-radius-lg)`. Names describe roles,
   not values.
3. Never hard-code hex/radius/shadow/spacing where a token exists;
   never use palette primitives (blue-500 style) in product CSS.
4. Spacing is a closed 4px scale (`--aet-space-1/2/3/4/6/8/12/16`).
   No 13px step — if the layout needs one, fix the layout.
5. Accessibility is contract: AA contrast, visible focus, state never
   by color alone (color + icon + text), visible label on every field,
   essential content never only in a tooltip. Respect
   `prefers-reduced-motion`; feedback motion 120–200ms ease-out.
6. Form controls are form-associated: set `name` + `label`, read
   `FormData` or `host.value`/`host.checked`, listen for native
   `input`/`change` on the host. Show validation via `error`, help via
   `hint`; placeholder is never the label.
7. Prefer documented patterns over custom markup: real `<table>`
   inside `aet-table`, real links inside `aet-nav`/`aet-breadcrumb`,
   real `<option>`s inside `aet-select`, `toast()` for notifications,
   `aet-dialog` for modals, `aet-empty-state` (with an action) for
   empty lists, `aet-skeleton` + parent `aria-busy` while loading.
8. One primary button per view/section; `loading` for async actions;
   buttons for actions, links for navigation.

## Verify

Render in the chosen language × both themes; check labels, focus order
and that no literal colors slipped in. Live examples of everything:
https://aether-ten-hazel.vercel.app/storybook/ (Storybook); landing at https://aether-ten-hazel.vercel.app/.
