# AETHER

[![npm](https://img.shields.io/npm/v/aether-ds.svg)](https://www.npmjs.com/package/aether-ds) [![license](https://img.shields.io/npm/l/aether-ds.svg)](LICENSE) [![components](https://img.shields.io/badge/components-83-blue.svg)](https://aether-ten-hazel.vercel.app/components/) [![WCAG](https://img.shields.io/badge/WCAG-2.2%20AA-green.svg)](https://aether-ten-hazel.vercel.app/storybook/)

```bash
npm install aether-ds
```

**One Core. Four design languages.** Build interfaces by hand or with AI and get
results that are **beautiful, consistent, standardized and easy** — every time.

AETHER is not four libraries, and not four themes. It is four visual philosophies
on a single Core: the same component contracts, the same accessibility
(WCAG 2.2 AA), the same semantics, shared design tokens. The same
`<aet-button>` changes shape, surface, feedback and identity with the language —
without changing its API. Pick the philosophy that fits your product; keep the
code you already wrote.

| Language | Philosophy | Wins by |
|---|---|---|
| **Glass** | Liquid Glass material, transparency, depth (modes: Liquid, Aero) | Impact |
| **Fun** | Personality and expression — square, blocky shapes (Cartoon, Editorial, Geometric, Pop modes) | Emotion |
| **MDL** | Familiarity and productivity — inspired by current Material, never copied | Habit |
| **Minimal** | Essentiality, precision, monochrome timelessness | Maturity |

Theme (`dark`/`light`) and density (`comfortable`/`compact`) are orthogonal axes:
they combine with any language. Switching language is not switching theme.

🌐 **Landing:** https://aether-ten-hazel.vercel.app/ · 🧩 **Component catalog:**
https://aether-ten-hazel.vercel.app/components/ — search all 83 components,
preview them in the four languages, copy examples and read the API. 📖 **Live
Storybook:** https://aether-ten-hazel.vercel.app/storybook/ — the playground
for variants, states, controls and accessibility checks, in English (default)
and pt-BR.

## Why AETHER

- **One contract, four identities** — 83 framework-agnostic Web Components
  (`aet-*`) that work in plain HTML, React, Vue, Svelte or anything that renders
  custom elements.
- **Tokens with roles, not values** — DTCG design tokens (`$value`/`$type`/
  `$description`) in three levels (Global, Language, Semantic). Components only
  consume semantic tokens; no literal hex where a token exists.
- **Accessibility is a requirement, not a preference** — WCAG 2.2 AA contrast
  proven by automated tests across every language × theme combination, state
  never communicated by color alone, visible focus, `prefers-reduced-motion`
  respected.
- **AI-ready by design** — semantic tokens, a documented contract for agents
  ([`AGENTS.md`](./AGENTS.md)) and predictable APIs make generated UI land on
  the system instead of next to it.
- **Zero runtime dependencies** — plain CSS custom properties and vanilla
  Web Components. No build step required.

## Installation

### npm

```bash
npm install aether-ds
```

### CDN (no build step)

```html
<link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/aether-ds/tokens/aether.css" />
<link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/aether-ds/src/components.css" />
<script type="module" src="https://cdn.jsdelivr.net/npm/aether-ds/src/index.js"></script>
```

## Usage

### With npm / a bundler

```js
import 'aether-ds/css';            // tokens (--aet-* + --aether-* aliases)
import 'aether-ds/components.css'; // component styles
import 'aether-ds';                // registers the aet-* elements
```

```html
<html data-aether-language="glass" data-aether-theme="dark" data-aether-density="comfortable">
  <body>
    <aet-button variant="primary">Save</aet-button>
  </body>
</html>
```

### Plain HTML (local files, no build)

```html
<html data-aether-language="fun" data-aether-mode="cartoon" data-aether-theme="light">
  <head>
    <link rel="stylesheet" href="tokens/aether.css" />
    <link rel="stylesheet" href="src/components.css" />
    <script type="module" src="src/index.js"></script>
  </head>
  <body>
    <aet-alert variant="success">Estimate approved by the customer.</aet-alert>
    <aet-button variant="primary">New work order</aet-button>
  </body>
</html>
```

### Axis attributes

| Attribute | Values | Notes |
|---|---|---|
| `data-aether-language` | `glass` · `fun` · `mdl` · `minimal` | the visual philosophy |
| `data-aether-mode` | `cartoon` · `editorial` · `geometric` · `pop` (Fun) · `liquid` · `aero` (Glass) | mode of the language: Fun modes, or Glass liquid (contained default) / aero (maximum glassmorphism) |
| `data-aether-theme` | `dark` · `light` | orthogonal axis |
| `data-aether-density` | `comfortable` · `compact` | orthogonal axis |

They can live on `<html>` or on any subtree — that is how the experiment renders
the same screen in four languages on a single page.

### Tokens in your own CSS

The source of truth is `tokens/aether.tokens.json` (DTCG); `tokens/aether.css`
is generated — never edit it by hand. Primary variables are `--aet-*`, with
`--aether-*` aliases kept for 0.1.0 compatibility. Names describe roles, not
values:

```css
.card {
  background: var(--aet-color-surface);
  border: 1px solid var(--aet-color-border);
  border-radius: var(--aet-radius-lg);
  padding: var(--aet-space-6);
  color: var(--aet-color-text);
}

.secondary-text {
  color: var(--aether-color-text-muted); /* compatibility alias */
}
```

Golden rule: **no literal hex where a token exists.**

## Components

83 `aet-*` Web Components, one contract across all four languages:

| Category | Components |
|---|---|
| Actions | `aet-button`, `aet-icon-button`, `aet-link`, `aet-chip`, `aet-tag`, `aet-segmented-control`, `aet-toggle-group` |
| Forms | `aet-input`, `aet-textarea`, `aet-select`, `aet-checkbox`, `aet-switch`, `aet-radio`, `aet-slider`, `aet-number-input`, `aet-combobox`, `aet-date-picker`, `aet-time-picker`, `aet-calendar`, `aet-color-picker`, `aet-file-upload`, `aet-rating`, `aet-form-field`, `aet-rich-text`, `aet-signature-pad`, `aet-otp-input`, `aet-password-field`, `aet-transfer-list`, `aet-cascader`, `aet-mentions`, `aet-image-cropper`, `aet-markdown-editor` |
| Feedback | `aet-alert`, `aet-banner`, `aet-badge`, `aet-toast`, `aet-progress`, `aet-spinner`, `aet-skeleton`, `aet-empty-state`, `aet-tooltip`, `aet-popover`, `aet-tour` |
| Navigation | `aet-nav`, `aet-bottom-navigation`, `aet-breadcrumb`, `aet-pagination`, `aet-tabs`, `aet-menu`, `aet-dropdown-menu`, `aet-context-menu`, `aet-command-palette`, `aet-stepper`, `aet-tree` |
| Data | `aet-table`, `aet-data-grid`, `aet-list`, `aet-avatar`, `aet-avatar-group`, `aet-stat`, `aet-chart`, `aet-timeline`, `aet-kanban`, `aet-code-block`, `aet-qr-code`, `aet-kbd`, `aet-map`, `aet-video-player`, `aet-audio-player`, `aet-pdf-viewer`, `aet-gantt`, `aet-org-chart`, `aet-diff-viewer` |
| Layout | `aet-card`, `aet-dialog`, `aet-drawer`, `aet-accordion`, `aet-carousel`, `aet-split-pane`, `aet-scroll-area`, `aet-divider`, `aet-image`, `aet-text`, `aet-heading` |

Browse them in the public
[component catalog](https://aether-ten-hazel.vercel.app/components/) — live
preview in Glass/Fun/MDL/Minimal, copyable example, API and guidance, generated
from the same manifest as `llms.txt` and the MCP server. Use the
[Storybook](https://aether-ten-hazel.vercel.app/storybook/) for variants,
states, controls and accessibility checks.

## Native (Rust / .NET, no webview)

The same tokens are exported for native Windows/Linux programs — no embedded
browser, no web simulator:

- [`native/rust/`](./native/rust/README.md) — Rust + egui/eframe:
  `AetButton`, `AetCard`, `AetBadge`, `AetInput` and a demo window switching
  language/theme/mode/density live. `cargo run -p aether-demo`.
- [`native/dotnet/`](./native/dotnet/) — .NET + Avalonia: generated XAML
  token dictionaries for all 20 variants, same identity on Windows and Linux.
- [`docs/NATIVE.md`](./docs/NATIVE.md) — architecture, stack choice and
  roadmap. [`docs/RUST-EXPLICADO.md`](./docs/RUST-EXPLICADO.md) — the Rust
  side explained step by step. *(pt-BR)*

Native is a foundation (4 proof components per stack), not yet the full
83-component library.

## For AI agents

- [`llms.txt`](https://aether-ten-hazel.vercel.app/llms.txt) /
  [`llms-full.txt`](https://aether-ten-hazel.vercel.app/llms-full.txt) —
  markdown-first docs, generated from the same source as the manifest.
- [`mcp/`](./mcp/README.md) — MCP server with 5 tools (`list_components`,
  `get_component`, `list_languages`, `get_tokens`, `get_usage_rules`) for
  Claude Code, Cursor and OpenCode; it answers the real API and refuses
  invented components.
- [`skills/aether-ds/SKILL.md`](./skills/aether-ds/SKILL.md) — installable
  Agent Skill. [`AGENTS.md`](./AGENTS.md) — the contract.

## Documentation

- [`docs/ORIGEM-E-VISAO.md`](./docs/ORIGEM-E-VISAO.md) — the full origin
  (2026-11-26): the four languages, the Fun modes, what was lost in translation
  and recovered. *(pt-BR)*
- [`docs/PRINCIPLES.md`](./docs/PRINCIPLES.md) — Core principles and the refusals
  of each language. *(pt-BR)*
- [`docs/linguagens/`](./docs/linguagens/) — Glass, Fun, MDL and Minimal in
  detail. *(pt-BR)*
- [`llms.txt`](https://aether-ten-hazel.vercel.app/llms.txt) / [`llms-full.txt`](https://aether-ten-hazel.vercel.app/llms-full.txt) — markdown-first docs for AI agents
- [`mcp/`](./mcp/README.md) — MCP server (list/get components, languages, tokens, usage rules) for Claude Code, Cursor and OpenCode
- [`skills/aether-ds/SKILL.md`](./skills/aether-ds/SKILL.md) — Agent Skill: when and how to use AETHER
- [`AGENTS.md`](./AGENTS.md) — the contract for AI agents consuming and
  contributing to AETHER. *(pt-BR)*
- [`CONTRIBUTING.md`](./CONTRIBUTING.md) · [`CHANGELOG.md`](./CHANGELOG.md)

## Development

Requires Node ≥ 20 (CI uses Node 24).

```bash
npm ci                    # install exactly the lockfile
npm run build:tokens      # regenerate tokens/aether.css from the DTCG JSON
npm test                  # component contracts + AA contrast
npm run storybook         # http://localhost:6006
npm run build-storybook   # static build (published on Vercel)
npm run build:site        # landing + /components/ + Storybook + llms.txt into dist/
npm run build:native      # regenerate native token exports (Rust/.NET)
```

The Storybook is deployed to **Vercel** on every push to `main`
(`vercel.json`): the build runs the test suite first, so a red test never
publishes. Vercel CI (beta, via Turborepo) runs `test`, `build-storybook` and `build:site`
as CI tasks; the GitHub Actions workflows stay manual while the account is
billing-blocked.

## Code signing policy

Windows binaries published in
[GitHub Releases](https://github.com/leocalazans/aether/releases) (currently
the native Rust demo, `aether-demo.exe`) follow this policy:

- Releases are built from the public source in this repository; the
  SHA-256 of every published binary is listed on its release page so anyone
  can verify the download.
- Only the project maintainer (Leonardo Calazans, [@leocalazans](https://github.com/leocalazans))
  approves and publishes releases. The maintainer account uses
  multi-factor authentication (MFA).
- Free code signing provided by [SignPath.io](https://signpath.io),
  certificate by [SignPath Foundation](https://signpath.org) —
  **application in progress**: binaries are **not signed yet**. Until
  signing is active, Windows may show an "unknown publisher" SmartScreen
  warning (More info → Run anyway). Never disable your antivirus to run
  AETHER binaries; if in doubt, build from source instead.
- Privacy: the demo collects no data and makes no network requests.

## License

MIT © 2026 Leonardo Calazans. See [`LICENSE`](./LICENSE).

---

### Known limit: Storybook chrome language

The `locale` toolbar axis (EN / pt-BR) translates AETHER content —
stories and docs pages. The Storybook manager chrome itself (sidebar,
search, Controls panel labels) stays in English: Storybook exposes no
public manager i18n API, so translating the chrome would mean forking
manager internals. Documented as a known limit, not a bug.

## Resumo em português (pt-BR)

**Um Core, quatro linguagens de design.** O AETHER não são quatro bibliotecas
nem quatro temas: são quatro filosofias visuais — **Glass** (material Liquid
Glass, transparência e profundidade), **Fun** (personalidade e expressão, com
formas quadradas/de bloco e modos Cartoon, Editorial, Geometric e Pop),
**MDL** (familiaridade e produtividade, inspirado no Material vigente sem
copiar) e **Minimal** (essencialidade monocromática) — sobre o mesmo Core:
mesmos contratos de componente, mesma acessibilidade (WCAG 2.2 AA), tokens
DTCG compartilhados. Tema (dark/light) e densidade (comfortable/compact) são
eixos ortogonais, combináveis com qualquer linguagem via atributos
`data-aether-*` no `<html>` ou em qualquer subárvore.

São 83 Web Components `aet-*` sem dependências de runtime, utilizáveis com npm
(`npm install aether-ds`), via CDN ou em HTML puro, sem build.
O [catálogo público de componentes](https://aether-ten-hazel.vercel.app/components/)
traz busca, preview vivo nas quatro linguagens, exemplo copiável e API dos 83
componentes; o [Storybook](https://aether-ten-hazel.vercel.app/storybook/) é o
playground de variantes, estados, controles e acessibilidade. Ambos são
publicados na Vercel a cada push na `main`, com os testes rodando no build. Os mesmos tokens são
exportados para programas nativos Windows/Linux sem webview — Rust
(egui/eframe, `native/rust/`) e .NET (Avalonia, `native/dotnet/`) — e a
camada para agentes de IA (llms.txt, MCP, skill) é gerada da mesma fonte.
A documentação detalhada (origem, princípios, linguagens, nativo) está em
`docs/`, em português. Licença MIT.
