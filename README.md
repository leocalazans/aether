# AETHER

**Um Core, quatro linguagens de design.** Criar interface à mão ou com IA e o resultado
sair **bonito, consistente, padronizado e fácil**.

Não são quatro bibliotecas nem quatro temas: são quatro filosofias visuais sobre o
mesmo Core — mesmos contratos de componente, mesma acessibilidade (WCAG 2.2 AA), mesma
semântica, tokens compartilhados. O mesmo `<aet-button>` muda de forma, superfície,
feedback e identidade conforme a linguagem, sem mudar a API.

| Linguagem | Filosofia | Conquista por |
|---|---|---|
| **Glass** | Material, transparência, profundidade | Impacto |
| **Fun** | Personalidade e expressão (modos Cartoon, Editorial, Geometric, Pop) | Emoção |
| **MDL** | Familiaridade e produtividade — inspirado no Material vigente, sem copiar | Costume |
| **Minimal** | Essencialidade, precisão, atemporalidade monocromática | Maturidade |

Tema (`dark`/`light`) e densidade (`comfortable`/`compact`) são eixos ortogonais:
combinam com qualquer linguagem. Trocar de linguagem não é trocar de tema.

📖 **Storybook:** https://aether-storybook.vercel.app/ — inclui o experimento
"Mesma tela, 4 linguagens": o mesmo dashboard nas quatro linguagens (+ Fun cartoon),
provando o Core único.

## Instalação

```bash
npm install @aether/design-system
```

## Uso

### Com npm / bundler

```js
import '@aether/design-system/css';            // tokens (--aet-* + aliases --aether-*)
import '@aether/design-system/components.css'; // estilos dos componentes
import '@aether/design-system';                // registra os elementos aet-*
```

```html
<html data-aether-language="glass" data-aether-theme="dark" data-aether-density="comfortable">
  <body>
    <aet-button variant="primary">Salvar</aet-button>
  </body>
</html>
```

### Sem build (link + script)

```html
<html data-aether-language="fun" data-aether-mode="cartoon" data-aether-theme="light">
  <head>
    <link rel="stylesheet" href="tokens/aether.css" />
    <link rel="stylesheet" href="src/components.css" />
    <script type="module" src="src/index.js"></script>
  </head>
  <body>
    <aet-alert variant="success">Orçamento aprovado pelo cliente.</aet-alert>
    <aet-button variant="primary">Nova ordem de serviço</aet-button>
  </body>
</html>
```

### Atributos de eixo

| Atributo | Valores | Observação |
|---|---|---|
| `data-aether-language` | `glass` · `fun` · `mdl` · `minimal` | a filosofia visual |
| `data-aether-mode` | `cartoon` · `editorial` · `geometric` · `pop` | só afeta o Fun |
| `data-aether-theme` | `dark` · `light` | eixo ortogonal |
| `data-aether-density` | `comfortable` · `compact` | eixo ortogonal |

Podem ir no `<html>` ou em qualquer subárvore — é assim que o experimento renderiza a
mesma tela em quatro linguagens na mesma página.

### Tokens em CSS próprio

A fonte da verdade é `tokens/aether.tokens.json` (DTCG: `$value`/`$type`/
`$description`); `tokens/aether.css` é gerado — nunca edite à mão. Variáveis
primárias `--aet-*`, com aliases `--aether-*` para compatibilidade com a 0.1.0.
Nome é papel, não valor:

```css
.card {
  background: var(--aet-color-surface);
  border: 1px solid var(--aet-color-border);
  border-radius: var(--aet-radius-lg);
  padding: var(--aet-space-6);
  color: var(--aet-color-text);
}

.texto-secundario {
  color: var(--aether-color-text-muted); /* alias compatível */
}
```

Regra de ouro: **nenhum hex literal onde existe token.**

## Componentes

23 Web Components `aet-*`, contrato único nas quatro linguagens:

| Categoria | Componentes |
|---|---|
| Actions | `aet-button` (variant primary/secondary/ghost/danger, size sm/md/lg, disabled, loading) |
| Forms | `aet-input`, `aet-textarea`, `aet-select`, `aet-checkbox`, `aet-switch`, `aet-radio` (label/name/value/disabled) |
| Feedback | `aet-alert` (info/success/warning/danger), `aet-badge`, `aet-toast` (+ função `toast()`), `aet-progress` (value/max), `aet-skeleton`, `aet-empty-state`, `aet-tooltip` |
| Navigation | `aet-nav`, `aet-breadcrumb`, `aet-pagination` (total/current, emite `aet-page-change`), `aet-tabs` + `aet-tab` |
| Data | `aet-table`, `aet-avatar` (initials/src) |
| Layout | `aet-card`, `aet-dialog` (`show()`/`close()`), `aet-divider` |

Exemplos vivos de todos, com variantes e estados, no
[Storybook](https://aether-storybook.vercel.app/).

## Documentação

- [`docs/ORIGEM-E-VISAO.md`](./docs/ORIGEM-E-VISAO.md) — a origem completa (26/11/2026),
  as 4 linguagens, os modos do Fun, o que se perdeu na tradução e foi recuperado.
- [`docs/PRINCIPLES.md`](./docs/PRINCIPLES.md) — princípios do Core + recusas por linguagem.
- [`docs/linguagens/`](./docs/linguagens/) — Glass, Fun, MDL e Minimal em detalhe.
- [`AGENTS.md`](./AGENTS.md) — contrato para agentes de IA consumirem e contribuírem.
- [`CONTRIBUTING.md`](./CONTRIBUTING.md) · [`CHANGELOG.md`](./CHANGELOG.md)

## Desenvolvimento

Requer Node ≥ 20 (CI usa Node 24).

```bash
npm ci                    # instala exatamente o lockfile
npm run build:tokens      # regenera tokens/aether.css a partir do JSON DTCG
npm test                  # contratos dos componentes + contraste AA
npm run storybook         # http://localhost:6006
npm run build-storybook   # build estático (publicado na Vercel)
```

CI (`.github/workflows/ci.yml`) roda em push/PR: paridade de tokens
(`git diff --exit-code tokens/aether.css`), testes e build do Storybook. Push na
Deploy do Storybook na Vercel a cada push na `main` (`vercel.json`; o build roda os testes antes, então teste vermelho não publica). Os workflows do GitHub Actions ficam manuais enquanto a conta estiver bloqueada por billing.

## Licença

MIT © 2026 Leonardo Calazans. Ver [`LICENSE`](./LICENSE).
