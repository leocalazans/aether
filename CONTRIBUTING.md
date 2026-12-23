# Contribuindo com o AETHER

Obrigado pelo interesse. O AETHER é opinião, não catálogo: um design system é uma
sequência de recusas documentadas. Antes de abrir PR, leia
[`docs/PRINCIPLES.md`](./docs/PRINCIPLES.md), a linguagem que você quer tocar em
[`docs/linguagens/`](./docs/linguagens/) e o contrato em [`AGENTS.md`](./AGENTS.md) —
vale para humanos e agentes de IA igualmente.

## Setup

Requer Node ≥ 20.

```bash
git clone https://github.com/leocalazans/aether.git
cd aether
npm ci
npm run storybook   # http://localhost:6006
```

## Regras que o CI cobra

1. **Tokens:** a fonte da verdade é `tokens/aether.tokens.json` (DTCG). Nunca edite
   `tokens/aether.css` à mão — rode `npm run build:tokens` e commite o CSS gerado
   junto. O CI reprova divergência.
2. **Sem hex literal** em componente ou tela onde existe token semântico (`--aet-*`).
   Nome de token é papel (`color.text-muted`), nunca valor (`blue-500`).
3. **Contrato único:** componente novo ou alterado funciona nas quatro linguagens
   (Glass/Fun/MDL/Minimal), nos dois temas e nas duas densidades — sem duplicar
   componente por linguagem.
4. **Contraste AA:** texto normal ≥ 4.5:1, texto grande/ícones ≥ 3:1, em toda
   combinação linguagem × tema. Estado nunca só por cor. Foco visível.
   `prefers-reduced-motion` zera durações.
5. **Stories obrigatórias:** componente novo entra com story (variantes e estados
   reais) e passa no painel de acessibilidade do Storybook.

## Token novo

Só entra se: resolve problema que já apareceu ≥ 2 vezes, tem papel semântico nomeável,
mantém contraste AA nos temas e não pode ser expresso por token existente. Token órfão
(sem consumidor) é removido no próximo minor. Renomear token publicado exige major.

## Antes de abrir o PR

```bash
npm run build:tokens
git diff --exit-code tokens/aether.css
npm test
npm run build-storybook
```

E confira visualmente no Storybook: quatro linguagens × dois temas (toolbar).
Atualize o `CHANGELOG.md` na seção `[Unreleased]`.

## Commits e branches

- Branch por mudança: `feat/...`, `fix/...`, `docs/...`, `chore/...`.
- Commits curtos e descritivos, no imperativo (`feat: adiciona aet-chip`,
  `fix: corrige contraste do badge warning no light`).
- PR pequeno e focado; descreva o problema, a decisão e como provou (comandos +
  stories), não só o que mudou.

## Licença

Ao contribuir, você concorda que sua contribuição é licenciada sob a
[MIT](./LICENSE), a mesma do projeto.
