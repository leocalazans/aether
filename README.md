# AETHER

Linguagem visual do ecossistema Engineering Blueprints.

**Glass · Fun · Minimal** — tokens primeiro, componentes depois.

> Status: **Fase 1 — tokens**. Nenhum componente ainda. É proposital: token sem governança
> vira 14 tons de azul em 4 frameworks.

## O que existe hoje

| Artefato | Descrição |
|---|---|
| [`tokens/aether.tokens.json`](./tokens/aether.tokens.json) | fonte da verdade (DTCG-like) |
| [`tokens/aether.css`](./tokens/aether.css) | CSS custom properties geradas à mão a partir do JSON |
| [`docs/PRINCIPLES.md`](./docs/PRINCIPLES.md) | as regras que decidem o que entra e o que não entra |

## Como consumir

```html
<link rel="stylesheet" href="https://cdn…/aether.css" />
```

```css
.card {
  background: var(--aether-surface);
  border: 1px solid var(--aether-border);
  border-radius: var(--aether-radius-lg);
  backdrop-filter: blur(var(--aether-blur));
}
```

Os templates do `engineering-blueprints` copiam os tokens em `src/styles.css` até o pacote
ser publicado (`@aether/tokens`). Regra: **nenhum template inventa cor**.

## Roadmap

| Fase | Entrega |
|---|---|
| 1 | Tokens (cor, tipografia, espaço, raio, sombra, blur, movimento) |
| 2 | Primitive components (button, input, card, badge, dialog) — headless |
| 3 | React + Vue adapters com a mesma API |
| 4 | Documentação interativa + visual regression |

## Princípio que não se negocia

AETHER é **opinião**, não catálogo. Um token existe porque resolve um problema recorrente;
não porque "fica bonito ter um token de gradiente". Ver [`docs/PRINCIPLES.md`](./docs/PRINCIPLES.md).

## Licença

MIT.
