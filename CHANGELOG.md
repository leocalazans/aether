# Changelog

Formato: [Keep a Changelog](https://keepachangelog.com/pt-BR/1.1.0/) · SemVer.

## [Unreleased]

## [1.0.0] - 2026-12-23

A versão que restaura o desenho original de 26/11/2026: um Core, **quatro linguagens**
e componentes de verdade. A 0.1.0 tinha uma linhagem só porque as linguagens se
perderam na tradução entre a conversa de desenho e a de execução (história completa em
`docs/ORIGEM-E-VISAO.md`).

### Added

- **Quatro linguagens de design** sobre um Core único, via `data-aether-language`:
  Glass (material/transparência/profundidade), Fun (personalidade/expressão),
  MDL (familiaridade/produtividade, inspirado no Material vigente sem copiar — a
  linguagem perdida no resumo de 30/11/2026) e Minimal (monocromática, proposta do Leo).
- **Quatro modos expressivos do Fun** via `data-aether-mode`: Cartoon, Editorial,
  Geometric e Pop — direções de arte, não novos design systems.
- **Eixos ortogonais** `data-aether-theme` (dark/light) e `data-aether-density`
  (comfortable/compact), combináveis com qualquer linguagem e aplicáveis a subárvores.
- **Tokens DTCG de verdade** (`$value`/`$type`/`$description`) em três níveis
  (Global, Language, Semantic), com gerador `scripts/build-tokens.mjs`
  (`npm run build:tokens`): o CSS deixou de ser derivado à mão e o CI cobra paridade.
- **23 Web Components `aet-*`** com contrato único nas quatro linguagens:
  `aet-button`, `aet-input`, `aet-textarea`, `aet-select`, `aet-checkbox`,
  `aet-switch`, `aet-radio`, `aet-card`, `aet-badge`, `aet-alert`, `aet-dialog`
  (`show()`/`close()`), `aet-tabs` + `aet-tab`, `aet-table`, `aet-nav`,
  `aet-breadcrumb`, `aet-pagination` (emite `aet-page-change`), `aet-progress`,
  `aet-skeleton`, `aet-avatar`, `aet-tooltip`, `aet-toast` (+ função `toast()`),
  `aet-divider` e `aet-empty-state`. Componentes consomem só tokens semânticos,
  sem hex literal.
- **Testes automatizados** (`npm test`, Node test runner + happy-dom): contratos dos
  componentes e contraste WCAG 2.2 AA em todas as combinações linguagem × tema.
- **Storybook** (HTML + Vite) com toolbar de linguagem/modo/tema/densidade, stories de
  todos os componentes, docs (Introdução, As 4 Linguagens, Tokens, Acessibilidade,
  Uso com IA), addon de acessibilidade e o experimento **"Mesma tela, 4 linguagens"**
  (dashboard realista nas quatro linguagens + Fun cartoon, mesmo HTML).
- **CI/CD no GitHub Actions**: CI em push/PR (paridade de tokens, testes, build do
  Storybook) e deploy do Storybook no GitHub Pages a cada push na `main`
  (https://leocalazans.github.io/aether/).
- **Documentação completa**: `docs/ORIGEM-E-VISAO.md` (origem integral de 26/11/2026),
  `docs/linguagens/{glass,fun,mdl,minimal}.md`, `docs/PRINCIPLES.md` reescrito
  (princípios do Core + recusas por linguagem), `CONTRIBUTING.md` e `AGENTS.md`
  atualizado com as invariantes novas.
- **Arquivo `LICENSE`** (MIT) — a 0.1.0 declarava MIT sem ter o arquivo.

### Changed

- Pacote renomeado de `@aether/tokens` para **`@aether/design-system`**, com exports
  `.` (componentes), `./css` e `./tokens.css` (tokens), `./components.css` e
  `./tokens` (JSON DTCG).
- Variáveis CSS primárias agora são `--aet-*`, com **aliases `--aether-*`** mantidos
  para compatibilidade com quem consumia a 0.1.0.
- Princípio "um efeito só / Fun é sutil" deixou de ser regra global e desceu um andar:
  vale dentro do Glass (identidade), enquanto o Fun é expressivo limitado pelo Core.
- README reescrito e corrigido (o exemplo da 0.1.0 usava variáveis inexistentes).

## [0.1.0] - 2026-11-30

### Added
- Estrutura inicial: `tokens/aether.tokens.json` + `tokens/aether.css`
- Fase 0: princípios documentados (`docs/PRINCIPLES.md`)
- Tokens de cor, tipografia, espaço, raio, sombra, blur, opacidade e movimento
  (43 tokens, uma linhagem dark glass)
- Classe utilitária `.aether-glass` (o único efeito sancionado)
- Pacote `@aether/tokens` com exports CSS/JSON
