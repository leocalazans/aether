# AGENTS.md — AETHER

Contrato de trabalho para agentes de IA (e humanos) neste repositório.
O propósito do sistema: criar à mão ou com IA e sair bonito, consistente,
padronizado e fácil. Este arquivo é como isso se garante na prática.

## Contexto

AETHER é um design system de **um Core e quatro linguagens** — Glass (material e
profundidade), Fun (expressivo, modos cartoon/editorial/geometric/pop), MDL (inspirado
no Material vigente, sem copiar) e Minimal (monocromático) — com tema dark/light e
densidade como eixos ortogonais. Tokens DTCG + Web Components `aet-*`. Origem e visão:
`docs/ORIGEM-E-VISAO.md`. Princípios: `docs/PRINCIPLES.md`. Recusas por linguagem:
`docs/linguagens/`.

## Invariantes

1. **O JSON DTCG é a fonte da verdade.** `tokens/aether.tokens.json`
   (`$value`/`$type`/`$description`) manda; `tokens/aether.css` é **gerado** por
   `npm run build:tokens` e **nunca editado à mão**. O CI reprova divergência
   (`git diff --exit-code tokens/aether.css`).
2. **Componente só consome token semântico.** Nada de hex literal, valor cru ou token
   global direto em `src/` e nas telas: só papéis (`--aet-color-text-muted`, nunca
   `blue-500`). Nome de token descreve para que serve, não o que é.
3. **Contrato único nas quatro linguagens.** Mesmo componente, mesma API, mesmo
   comportamento e acessibilidade em Glass/Fun/MDL/Minimal; muda forma, superfície,
   feedback e identidade via tokens e atributos `data-aether-*`. Proibido componente
   duplicado por linguagem e proibida quinta linguagem.
4. **Contraste AA testado.** Texto normal ≥ 4.5:1, texto grande/ícones ≥ 3:1
   (WCAG 2.2 AA), em toda combinação linguagem × tema, provado por `npm test`.
   Estado nunca só por cor: cor + ícone + texto. Foco sempre visível.
   `prefers-reduced-motion` zera durações.
5. **Eixos ortogonais.** `data-aether-language` (glass/fun/mdl/minimal),
   `data-aether-mode` (cartoon/editorial/geometric/pop — só afeta o Fun),
   `data-aether-theme` (dark/light), `data-aether-density` (comfortable/compact).
   Linguagem não é tema; não misture os eixos.
6. **Recusas por linguagem são lei local.** Glass: um efeito só, contido (sem
   gradiente/glow/sombra colorida). Fun: expressivo, nunca infantil, tom direto em
   fluxo crítico. MDL: inspirado no Material, sem copiar. Minimal: monocromático,
   sem cor decorativa, sem vazio que remove informação.
7. **Token novo exige** papel semântico nomeável, uso real, contraste verificado nos
   temas e entrada no `CHANGELOG.md`. Token órfão sai no próximo minor. Renomear
   token/atributo publicado exige major — é contrato público.
8. **Escalas fechadas.** Espaço base 4px (não existe 13px); movimento de feedback 120–200ms
   ease-out (`duration-slow` 320ms só para superfície grande/dialog, nunca para
   fazer o usuário esperar feedback). Se falta um degrau, o layout está errado, não a escala.

## Proibido

- Editar `tokens/aether.css` à mão ou commitar CSS divergente do JSON.
- Hex literal / valor cru em componente ou tela onde existe token semântico.
- Adicionar token "por simetria" (ex.: `radius.2xl` sem uso real).
- Tema, linguagem ou modo sem paridade de contraste AA verificada.
- Comunicar estado só por cor; remover label; esconder essencial em tooltip.
- Copiar componentes/tokens do Material Design no MDL.
- Renomear token, atributo `data-aether-*` ou evento publicado sem major.

## Comandos de verificação

```bash
npm ci                    # instala exatamente o lockfile
npm run build:tokens      # regenera tokens/aether.css a partir do JSON DTCG
git diff --exit-code tokens/aether.css   # paridade: CSS gerado == commitado
npm test                  # contratos dos componentes + contraste AA
npm run build-storybook   # documentação interativa compila
npm run storybook         # dev em http://localhost:6006 (toolbar: linguagem/modo/tema/densidade)
```

Antes de dizer "pronto": os cinco primeiros comandos verdes e a tela conferida no
Storybook nas quatro linguagens e nos dois temas. Prove, não afirme.
