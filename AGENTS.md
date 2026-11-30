# AGENTS.md — AETHER

## Contexto

Design system do ecossistema. Hoje: **só tokens**. Consumido por `engineering-blueprints`
(templates copiam os tokens).

## Invariantes

1. `tokens/aether.tokens.json` é a **fonte da verdade**. `aether.css` é derivado — se divergir,
   o JSON ganha e o CSS é corrigido.
2. Nome de token: `aether.<categoria>.<papel>` (ex.: `aether.color.accent`, `aether.radius.lg`).
   Nunca nome de valor (`blue-500` é valor, não papel).
3. Todo token novo precisa de: papel semântico, uso real em pelo menos um template, e entrada
   no `CHANGELOG.md`.
4. Contraste mínimo: **4.5:1** para texto normal, 3:1 para texto grande e ícones.
5. Nenhum componente antes da Fase 2 do README. Não antecipe.

## Proibido

- Adicionar token "por simetria" (ex.: `radius.2xl` sem uso).
- Hex literal em componente/template quando existe token.
- Tema claro sem paridade de contraste verificada.
- Renomear token publicado sem major (é contrato público).

## Verificação (manual, Fase 1)

- [ ] `aether.css` contém exatamente as custom properties do JSON
- [ ] contraste conferido nos pares `bg × text`, `bg × muted`, `accent × bg`
